import { BadRequestException, Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import * as fs from 'fs/promises';
import * as path from 'path';
import { parseCsv } from '../../../common/utils/csv-parse.util';
import { transliterate } from '../../../common/utils/transliteration.util';
import { Section } from '../entities/section.entity';
import { Product } from '../entities/product.entity';
import { Brand } from '../entities/brand.entity';
import { ProductImage } from '../entities/product-images.entity';
import { FileStorageService } from '../../common/services/file-storage.service';
import { CreateSectionCommand } from '../commands/impl/create-section.command';
import { UpdateSectionCommand } from '../commands/impl/update-section.command';
import { CreateProductCommand } from '../commands/impl/create-product.command';
import { UpdateProductCommand } from '../commands/impl/update-product.command';
import { ImportProgressService } from './import-progress.service';
import type { CsvImportResult } from '../types/csv-import.types';
import { ImageSanitizerService } from '../../common/services/image-sanitizer.service';
import { isHexColor } from '../../../common/utils/hex-color.util';

type CsvRow = Record<string, string>;

@Injectable()
export class CsvImportService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly commandBus: CommandBus,
    private readonly fileStorageService: FileStorageService,
    @InjectRepository(Section)
    private readonly sectionRepo: Repository<Section>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(ProductImage)
    private readonly productImageRepo: Repository<ProductImage>,
    private readonly importProgressService: ImportProgressService,
    private readonly imageSanitizerService: ImageSanitizerService,
  ) {}

  /**
   * Разбирает CSV и передаёт данные в существующие команды создания/обновления разделов и товаров.
   */
  async importFromCsv(fileBuffer: Buffer): Promise<CsvImportResult> {
    const rows = parseCsv(fileBuffer.toString('utf8'));
    if (!rows.length) {
      throw new BadRequestException('CSV file is empty');
    }

    const sectionRows = rows.filter((row) => row.type === 'section');
    const productRows = rows.filter((row) => row.type === 'product');
    const unknownRows = rows.filter((row) => row.type !== 'section' && row.type !== 'product');

    if (unknownRows.length) {
      throw new BadRequestException('CSV row type must be section or product');
    }

    const totalSteps = sectionRows.length + productRows.length;
    let completedSteps = 0;
    this.reportImportProgress(completedSteps, totalSteps);

    await this.importSections(sectionRows, () => {
      completedSteps += 1;
      this.reportImportProgress(completedSteps, totalSteps);
    });
    await this.importProducts(productRows, () => {
      completedSteps += 1;
      this.reportImportProgress(completedSteps, totalSteps);
    });

    return {
      sections: sectionRows.length,
      products: productRows.length,
    };
  }

  /**
   * Переводит долю обработанных строк CSV в процент импорта до этапа переиндексации.
   * @param completedSteps — сколько разделов и товаров уже обработано
   * @param totalSteps — общее число разделов и товаров
   */
  private reportImportProgress(completedSteps: number, totalSteps: number): void {
    if (totalSteps <= 0) {
      this.importProgressService.setPercent(85);
      return;
    }

    this.importProgressService.setPercent(Math.round((completedSteps / totalSteps) * 85));
  }

  private async importSections(rows: CsvRow[], onRowImported: () => void): Promise<void> {
    const pending = [...rows];
    const sectionIdsByCode = new Map<string, number>();
    const existing = await this.sectionRepo.find();
    for (const section of existing) {
      sectionIdsByCode.set(section.code, section.id);
    }

    while (pending.length) {
      const nextIndex = pending.findIndex((row) => {
        if (!row.parent_code) {
          return true;
        }
        return sectionIdsByCode.has(row.parent_code);
      });

      if (nextIndex < 0) {
        throw new BadRequestException('CSV sections have unknown or cyclic parent_code');
      }

      const row = pending.splice(nextIndex, 1)[0];
      this.assertRequired(row, ['code', 'title']);

      const parentId = row.parent_code ? sectionIdsByCode.get(row.parent_code) : undefined;
      if (row.parent_code && !parentId) {
        throw new BadRequestException(`Parent section ${row.parent_code} not found`);
      }

      const active = this.parseBoolean(row.active, true);
      const existingSection =
        (await this.sectionRepo.findOne({ where: { code: row.code } })) ??
        (await this.sectionRepo.findOne({ where: { title: row.title } }));

      if (existingSection) {
        await this.commandBus.execute(
          new UpdateSectionCommand(
            existingSection.id,
            active,
            row.title,
            parentId,
            row.code,
          ),
        );
        sectionIdsByCode.set(row.code, existingSection.id);
        onRowImported();
        continue;
      }

      const created = await this.commandBus.execute(
        new CreateSectionCommand(row.title, parentId, row.code, active),
      );
      sectionIdsByCode.set(row.code, created.section_id);
      onRowImported();
    }
  }

  private async importProducts(rows: CsvRow[], onRowImported: () => void): Promise<void> {
    for (const row of rows) {
      this.assertRequired(row, [
        'code',
        'title',
        'price',
        'section_codes',
        'image_set',
        'image_count',
      ]);

      const price = Number(row.price);
      if (!Number.isFinite(price) || price < 0) {
        throw new BadRequestException(`Invalid price for product ${row.code}`);
      }

      if (row.color && !isHexColor(row.color)) {
        throw new BadRequestException(`Invalid color for product ${row.code}`);
      }

      const imageCount = Number(row.image_count);
      if (!Number.isInteger(imageCount) || imageCount < 3 || imageCount > 5) {
        throw new BadRequestException(`image_count for product ${row.code} must be from 3 to 5`);
      }

      const sectionIds = await this.resolveSectionIds(row);
      const brand = await this.upsertBrand(row.brand_code, row.brand_name);
      const images = await this.imageSanitizerService.sanitizeUploadedImages(
        await this.prepareTempImages(row.image_set, imageCount),
      );
      if (!images?.length) {
        throw new BadRequestException(`Images for product ${row.code} are required`);
      }
      const active = this.parseBoolean(row.active, true);

      const existingProduct =
        (await this.productRepo.findOne({ where: { code: row.code } })) ??
        (await this.productRepo.findOne({ where: { title: row.title } }));

      let productId: number;
      try {
        if (existingProduct) {
          const currentImages = await this.productImageRepo.find({
            where: { productId: existingProduct.id },
          });

          await this.commandBus.execute(
            new UpdateProductCommand(
              existingProduct.id,
              active,
              row.title,
              sectionIds,
              price,
              row.color || undefined,
              row.preview_text || undefined,
              brand?.id,
              images,
              currentImages.map((image) => image.id),
              row.code,
            ),
          );
          productId = existingProduct.id;
        } else {
          productId = await this.commandBus.execute(
            new CreateProductCommand(
              row.title,
              sectionIds,
              price,
              row.color || undefined,
              row.preview_text || undefined,
              brand?.id,
              images,
              row.code,
              active,
            ),
          );
        }
      } catch (error) {
        await this.fileStorageService.cleanupTemp(
          images.map((file) => ({
            tmpPath: file.path,
            destPath: file.path,
            name: file.originalname,
          })),
        );
        throw error;
      }

      await this.waitForProductImages(productId, imageCount);
      onRowImported();
    }
  }

  private async resolveSectionIds(row: CsvRow): Promise<number[]> {
    const sectionCodes = row.section_codes
      .split('|')
      .map((code) => code.trim())
      .filter(Boolean);

    if (!sectionCodes.length) {
      throw new BadRequestException(`Product ${row.code} must have section_codes`);
    }

    const sectionIds: number[] = [];
    for (const code of sectionCodes) {
      const section = await this.sectionRepo.findOne({ where: { code } });
      if (!section) {
        throw new BadRequestException(`Section ${code} not found for product ${row.code}`);
      }
      sectionIds.push(section.id);
    }

    return sectionIds;
  }

  private async upsertBrand(brandCode: string, brandName: string): Promise<Brand | undefined> {
    const name = brandName.trim();
    const code = (brandCode.trim() || transliterate(name) || '').trim();

    if (!name && !code) {
      return undefined;
    }

    if (!code) {
      throw new BadRequestException(`Cannot build brand code for ${name}`);
    }

    const brandRepo = this.dataSource.getRepository(Brand);
    const brandByCode = await brandRepo.findOne({ where: { code } });
    if (brandByCode) {
      return brandByCode;
    }

    if (name) {
      const brandByName = await brandRepo.findOne({ where: { name } });
      if (brandByName) {
        return brandByName;
      }
    }

    if (!name) {
      throw new BadRequestException(`Brand ${code} not found and brand_name is empty`);
    }

    return brandRepo.save(brandRepo.create({ code, name }));
  }

  private async prepareTempImages(
    imageSet: string,
    imageCount: number,
  ): Promise<Express.Multer.File[]> {
    const sourceFiles = await this.getImageSetFiles(imageSet, imageCount);
    const tempDir = path.join(this.fileStorageService.getTmpDir(), randomUUID());
    await fs.mkdir(tempDir, { recursive: true });

    const files: Express.Multer.File[] = [];
    for (const sourcePath of sourceFiles) {
      const originalname = path.basename(sourcePath);
      const tmpPath = path.join(tempDir, originalname);
      await fs.copyFile(sourcePath, tmpPath);
      files.push(this.toMulterFile(tmpPath, originalname));
    }

    return files;
  }

  private async getImageSetFiles(imageSet: string, imageCount: number): Promise<string[]> {
    if (!/^set-[1-8]$/.test(imageSet)) {
      throw new BadRequestException(`Unknown image_set ${imageSet}`);
    }

    const dir = path.join(process.cwd(), 'seeds', 'images', imageSet);
    let files: string[] = [];
    try {
      files = (await fs.readdir(dir))
        .filter((file) => /\.(jpe?g|png|webp)$/i.test(file))
        .sort()
        .map((file) => path.join(dir, file));
    } catch {
      throw new BadRequestException(`Image set ${imageSet} not found`);
    }

    if (files.length < imageCount) {
      throw new BadRequestException(`Image set ${imageSet} has fewer than ${imageCount} files`);
    }

    return files.slice(0, imageCount);
  }

  private toMulterFile(filePath: string, originalname: string): Express.Multer.File {
    return {
      fieldname: 'images',
      originalname,
      encoding: '7bit',
      mimetype: 'image/jpeg',
      destination: path.dirname(filePath),
      filename: originalname,
      path: filePath,
      size: 0,
      buffer: Buffer.alloc(0),
      stream: undefined as unknown as Express.Multer.File['stream'],
    };
  }

  private async waitForProductImages(productId: number, expectedCount: number): Promise<void> {
    for (let attempt = 0; attempt < 50; attempt++) {
      const images = await this.productImageRepo.find({ where: { productId } });
      if (images.length >= expectedCount) {
        const exists = await Promise.all(
          images.map(async (image) => {
            try {
              await fs.access(image.path);
              return true;
            } catch {
              return false;
            }
          }),
        );

        if (exists.every(Boolean)) {
          return;
        }
      }

      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    throw new BadRequestException(`Images for product ${productId} were not saved`);
  }

  private parseBoolean(value: string, fallback: boolean): boolean {
    if (!value) {
      return fallback;
    }
    if (value === 'true' || value === '1') {
      return true;
    }
    if (value === 'false' || value === '0') {
      return false;
    }
    throw new BadRequestException(`Invalid boolean value ${value}`);
  }

  private assertRequired(row: CsvRow, fields: string[]): void {
    for (const field of fields) {
      if (!row[field]) {
        throw new BadRequestException(`CSV field ${field} is required`);
      }
    }
  }
}
