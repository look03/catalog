import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  ParseIntPipe,
  Delete,
  UploadedFiles,
  UploadedFile,
  Query,
  Req,
  UseGuards,
  UseInterceptors,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { BaseProductDto } from './dto/base-product.dto';
import { BaseSectionDto } from './dto/base-section.dto';
import { CreateProductCommand } from './commands/impl/create-product.command';
import { UpdateProductCommand } from './commands/impl/update-product.command';
import { DeleteProductCommand } from './commands/impl/delete-product.command';
import { CreateSectionCommand } from './commands/impl/create-section.command';
import { UpdateSectionCommand } from './commands/impl/update-section.command';
import { DeleteSectionCommand } from './commands/impl/delete-section.command';
import { UpdateProductDto } from './dto/update-product.dto';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { UploadFiles } from '../../common/decorators/upload-files.decorator';
import { ReIndexSearchCommand } from './commands/impl/reindex-search.command';
import { ImportCsvCommand } from './commands/impl/import-csv.command';
import type { CsvImportResult } from './types/csv-import.types';
import { ReindexProgressService } from '../catalog/services/reindex-progress.service';
import type { ReindexProgress } from '../catalog/types/reindex-progress.types';
import { ImportProgressService } from './services/import-progress.service';
import type { ImportProgress } from './types/import-progress.types';
import { GetProductsQuery } from './queries/impl/get-products.query';
import { GetSectionsQuery } from './queries/impl/get-sections.query';
import { GetBrandsQuery } from './queries/impl/get-brands.query';
import { GetModalSectionQuery } from './queries/impl/get-modal-sections.query';
import { GetSectionsForSelectQuery } from './queries/impl/get-sections-for-select.query';
import { BasePaginationFilterDto } from './dto/base-pagination-filter.query.dto';
import { BulkDeleteDto } from './dto/bulk-delete.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Section } from './entities/section.entity';
import { Products } from './types/product.types';
import { Sections, SectionOption } from './types/section.types';
import { JwtGuard } from '../auth/infrastructure/jwt.guard';
import { RolesGuard } from '../auth/infrastructure/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { BrandProduct } from './types/brand.types';
import { DecryptJwtGuard } from '../auth/infrastructure/decript.guard';
import type { JwtUser } from '../auth/types/auth.types';
import { UserInfo } from './types/user.types';
import { GetUserDataQuery } from './queries/impl/get-user-data.query';
import { GetSectionByIdQuery } from './queries/impl/get-section-by-id.query';
import { GetProductByIdQuery } from './queries/impl/get-product-by-id.query';
import type { EditProduct } from './types/product.types';
import { ImageSanitizerService } from '../common/services/image-sanitizer.service';
import { CSV_MAX_BYTES } from '../../common/constants/security.constants';

@Roles('admin')
@UseGuards(DecryptJwtGuard, JwtGuard, RolesGuard)
@ApiTags('admin')
@Controller('admin/')
export class AdminController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    private readonly reindexProgressService: ReindexProgressService,
    private readonly importProgressService: ImportProgressService,
    @InjectRepository(Section)
    private readonly sectionRepo: Repository<Section>,
    private readonly imageSanitizerService: ImageSanitizerService,
  ) {}

  /**
   * Создаёт секцию по title и parent_section_id, возвращает список секций.
   * @param dto — DTO с title и parent_section_id
   * @returns список секций
   */
  @Post('section/')
  @ApiOperation({ summary: 'Создать секцию' })
  async createSection(
    @Body() dto: BaseSectionDto,
    @Query() query: BasePaginationFilterDto,
  ): Promise<Sections> {
    await this.commandBus.execute(new CreateSectionCommand(dto.sectionName, dto.parentSectionId));

    const { page, limit, sort, order } = query;
    return this.queryBus.execute(new GetSectionsQuery(page, limit, sort, order));
  }

  /**
   * Обновляет секцию по id (active, title, parent_section_id), возвращает список секций.
   * @param id — id секции
   * @param dto — DTO с полями для обновления
   * @returns список секций
   */
  @Patch('section/:id')
  @ApiOperation({ summary: 'Обновить секцию по id' })
  @ApiParam({ name: 'id', type: Number })
  async updateSection(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: BaseSectionDto,
    @Query() query: BasePaginationFilterDto,
  ): Promise<Sections> {
    await this.commandBus.execute(
      new UpdateSectionCommand(id, dto.active, dto.sectionName, dto.parentSectionId),
    );

    const { page, limit, sort, order } = query;
    return this.queryBus.execute(new GetSectionsQuery(page, limit, sort, order));
  }

  /**
   * Удаляет секцию по id, возвращает список секций.
   * @param id — id секции
   * @returns список секций
   */
  @Delete('section/:id')
  @ApiOperation({ summary: 'Удалить секцию по id' })
  @ApiParam({ name: 'id', type: Number })
  async deleteSection(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: BasePaginationFilterDto,
  ): Promise<Sections> {
    await this.commandBus.execute(new DeleteSectionCommand(id));

    const { page, limit, sort, order, filters } = query;
    return this.queryBus.execute(new GetSectionsQuery(page, limit, sort, order, filters));
  }

  /**
   * Удаляет несколько секций и возвращает актуальный список.
   * Сначала удаляются более глубокие разделы, чтобы родитель не снимал уже выбранных потомков раньше времени.
   */
  @Post('sections/bulk-delete')
  @ApiOperation({ summary: 'Массово удалить секции' })
  async bulkDeleteSections(
    @Body() dto: BulkDeleteDto,
    @Query() query: BasePaginationFilterDto,
  ): Promise<Sections> {
    const sections = await this.sectionRepo.find({
      where: { id: In(dto.ids) },
    });
    const orderedIds = [...sections]
      .sort((left, right) => (right.path?.length ?? 0) - (left.path?.length ?? 0))
      .map((section) => section.id);

    for (const id of orderedIds) {
      try {
        await this.commandBus.execute(new DeleteSectionCommand(id));
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          throw error;
        }
      }
    }

    const { page, limit, sort, order, filters } = query;
    return this.queryBus.execute(new GetSectionsQuery(page, limit, sort, order, filters));
  }

  /**
   * Получить секцию по id
   * @param id
   */
  @Get('section/:id')
  @ApiOperation({ summary: 'Получить секцию по id' })
  @ApiParam({ name: 'id', type: Number })
  async getSectionById(@Param('id', ParseIntPipe) id: number): Promise<Sections> {
    return this.queryBus.execute(new GetSectionByIdQuery(id));
  }

  /**
   * Возвращает список секций с пагинацией и фильтрами (name, sort, order).
   * @param query — параметры пагинации и сортировки
   * @returns список секций
   */
  /**
   * Возвращает секции для выпадающих списков в иерархическом виде (без ограничения вложенности).
   */
  @Get('sections/options')
  @ApiOperation({ summary: 'Секции для select (иерархия)' })
  async getSectionsForSelect(): Promise<SectionOption[]> {
    return this.queryBus.execute(new GetSectionsForSelectQuery());
  }

  @Get('sections/')
  async getSections(@Query() query: BasePaginationFilterDto): Promise<Sections> {
    const { page, limit, sort, order, filters } = query;
    return this.queryBus.execute(new GetSectionsQuery(page, limit, sort, order, filters));
  }

  /**
   * Создаёт продукт с изображениями и привязкой к секциям и бренду, возвращает список продуктов.
   * @param dto — DTO продукта
   * @param images — загруженные изображения
   * @returns список продуктов
   */
  @Post('product/')
  @ApiOperation({ summary: 'Создать продукт' })
  @UploadFiles()
  async createProduct(
    @Body() dto: BaseProductDto,
    @UploadedFiles() images: Express.Multer.File[],
    @Query() query: BasePaginationFilterDto,
  ): Promise<Products> {
    const safeImages = await this.imageSanitizerService.sanitizeUploadedImages(images);
    await this.commandBus.execute(
      new CreateProductCommand(
        dto.title,
        dto.section_ids,
        dto.price,
        dto.color,
        dto.preview_text,
        dto.brand_id,
        safeImages,
      ),
    );

    const { page, limit, sort, order } = query;
    return this.queryBus.execute(new GetProductsQuery(page, limit, sort, order));
  }

  /**
   * Обновляет продукт по id (включая изображения и секции), возвращает список продуктов.
   * @param id — id продукта
   * @param dto — DTO с полями для обновления
   * @param images — загруженные изображения
   * @returns список продуктов
   */
  @Patch('product/:id')
  @ApiOperation({ summary: 'Обновить продукт по id' })
  @ApiParam({ name: 'id', type: Number })
  @UploadFiles()
  async updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
    @UploadedFiles() images: Express.Multer.File[],
    @Query() query: BasePaginationFilterDto,
  ): Promise<Products> {
    const safeImages = await this.imageSanitizerService.sanitizeUploadedImages(images);
    await this.commandBus.execute(
      new UpdateProductCommand(
        id,
        dto.active,
        dto.title,
        dto.section_ids,
        dto.price,
        dto.color,
        dto.preview_text,
        dto.brand_id,
        safeImages,
        dto.image_ids_to_remove,
      ),
    );
    const { page, limit, sort, order } = query;

    return this.queryBus.execute(new GetProductsQuery(page, limit, sort, order));
  }

  /**
   * Удаляет продукт по id, возвращает список продуктов.
   * @param id — id продукта
   * @returns список продуктов
   */
  @Delete('product/:id')
  @ApiOperation({ summary: 'Удалить продукт по id' })
  @ApiParam({ name: 'id', type: Number })
  async deleteProduct(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: BasePaginationFilterDto,
  ): Promise<Products> {
    await this.commandBus.execute(new DeleteProductCommand(id));

    const { page, limit, sort, order, filters } = query;
    return this.queryBus.execute(new GetProductsQuery(page, limit, sort, order, filters));
  }

  /**
   * Удаляет несколько товаров и возвращает актуальный список.
   */
  @Post('products/bulk-delete')
  @ApiOperation({ summary: 'Массово удалить товары' })
  async bulkDeleteProducts(
    @Body() dto: BulkDeleteDto,
    @Query() query: BasePaginationFilterDto,
  ): Promise<Products> {
    for (const id of dto.ids) {
      try {
        await this.commandBus.execute(new DeleteProductCommand(id));
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          throw error;
        }
      }
    }

    const { page, limit, sort, order, filters } = query;
    return this.queryBus.execute(new GetProductsQuery(page, limit, sort, order, filters));
  }

  /**
   * Получить товар по id для редактирования (включая изображения).
   * @param id — id товара
   */
  @Get('product/:id')
  @ApiOperation({ summary: 'Получить товар по id для редактирования' })
  @ApiParam({ name: 'id', type: Number })
  async getProductById(@Param('id', ParseIntPipe) id: number): Promise<EditProduct | null> {
    return this.queryBus.execute(new GetProductByIdQuery(id));
  }

  /**
   * Возвращает список продуктов с пагинацией и фильтрами (name, sort, order).
   * @param query — параметры пагинации и сортировки
   * @returns список продуктов
   */
  @Get('products/')
  async getProducts(@Query() query: BasePaginationFilterDto): Promise<Products> {
    const { page, limit, sort, order, filters } = query;
    return this.queryBus.execute(new GetProductsQuery(page, limit, sort, order, filters));
  }

  /**
   * Возвращает список брендов.
   * @returns список брендов (id, name)
   */
  @Get('brands/')
  async getBrands(): Promise<BrandProduct[] | null> {
    return this.queryBus.execute(new GetBrandsQuery());
  }

  /**
   * Возвращает секции для модального окна (например, выбор родителя).
   * @returns секции для модалки
   */
  @Get('modal-sections/')
  async getModalSection(): Promise<BrandProduct[] | null> {
    return this.queryBus.execute(new GetModalSectionQuery());
  }

  /**
   * Запускает переиндексацию Elasticsearch.
   * @returns результат выполнения команды
   */
  @Post('re-index/')
  @ApiOperation({ summary: 'Переиндексировать эластик' })
  reIndex() {
    return this.commandBus.execute(new ReIndexSearchCommand());
  }

  /**
   * Импортирует разделы и товары из CSV и запускает полную переиндексацию.
   */
  @Post('import-csv/')
  @ApiOperation({ summary: 'Загрузить контент из CSV' })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: CSV_MAX_BYTES },
      fileFilter: (_req, file, callback) => {
        const filename = file.originalname?.toLowerCase() ?? '';
        if (!filename.endsWith('.csv')) {
          callback(new BadRequestException('Only CSV files are allowed'), false);
          return;
        }
        callback(null, true);
      },
    }),
  )
  async importCsv(@UploadedFile() file?: Express.Multer.File): Promise<CsvImportResult> {
    if (!file?.buffer?.length) {
      throw new BadRequestException('CSV file is required');
    }

    const filename = file.originalname?.toLowerCase() ?? '';
    if (!filename.endsWith('.csv')) {
      throw new BadRequestException('Only CSV files are allowed');
    }

    return this.commandBus.execute(new ImportCsvCommand(file.buffer));
  }

  /**
   * Возвращает текущий процент импорта CSV.
   * @returns процент, статус и этап задачи
   */
  @Get('import-csv/progress')
  @ApiOperation({ summary: 'Прогресс импорта CSV' })
  getImportProgress(): ImportProgress {
    return this.importProgressService.getProgress();
  }

  /**
   * Возвращает текущий процент переиндексации Elasticsearch.
   * @returns процент и статус задачи
   */
  @Get('re-index/progress')
  @ApiOperation({ summary: 'Прогресс переиндексации эластика' })
  getReindexProgress(): ReindexProgress {
    return this.reindexProgressService.getProgress();
  }

  /**
   * Возвращает данные о пользователе
   * @returns
   */
  @Get('user/')
  async getUserData(@Req() req: Request & { user: JwtUser }): Promise<UserInfo | null> {
    return this.queryBus.execute(new GetUserDataQuery(req.user.userId));
  }
}
