import { BadRequestException, Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { randomUUID } from 'crypto';
import sharp from 'sharp';
import {
  ALLOWED_SHARP_FORMATS,
  IMAGE_MAX_BYTES,
} from '../../../common/constants/security.constants';
import { resolveInsideRoot } from '../../../common/utils/safe-path.util';

const FORMAT_TO_EXTENSION: Record<(typeof ALLOWED_SHARP_FORMATS)[number], string> = {
  jpeg: '.jpg',
  png: '.png',
  webp: '.webp',
};

@Injectable()
export class ImageSanitizerService {
  /**
   * Проверяет сигнатуру файла, перекодирует изображение и даёт ему UUID-имя.
   * @param file — загруженный или скопированный временный файл
   * @returns файл с безопасным путём и именем
   */
  async sanitizeUploadedImage(file: Express.Multer.File): Promise<Express.Multer.File> {
    const sourcePath = resolveInsideRoot(path.dirname(file.path), file.path);
    const buffer = await fs.readFile(sourcePath);

    if (!buffer.length || buffer.length > IMAGE_MAX_BYTES) {
      throw new BadRequestException('Image file is empty or too large');
    }

    let format: string | undefined;
    try {
      const metadata = await sharp(buffer, { failOn: 'warning' }).metadata();
      format = metadata.format;
    } catch {
      throw new BadRequestException('Only jpeg, png and webp images are allowed');
    }

    if (!format || !ALLOWED_SHARP_FORMATS.includes(format as (typeof ALLOWED_SHARP_FORMATS)[number])) {
      throw new BadRequestException('Only jpeg, png and webp images are allowed');
    }

    const safeFormat = format as (typeof ALLOWED_SHARP_FORMATS)[number];
    const filename = `${randomUUID()}${FORMAT_TO_EXTENSION[safeFormat]}`;
    const destPath = path.join(path.dirname(sourcePath), filename);

    const pipeline = sharp(buffer, { failOn: 'warning' }).rotate();
    if (safeFormat === 'jpeg') {
      await pipeline.jpeg({ quality: 85 }).toFile(destPath);
    } else if (safeFormat === 'png') {
      await pipeline.png().toFile(destPath);
    } else {
      await pipeline.webp({ quality: 85 }).toFile(destPath);
    }

    if (destPath !== sourcePath) {
      await fs.unlink(sourcePath).catch(() => undefined);
    }

    return {
      ...file,
      originalname: filename,
      filename,
      path: destPath,
      mimetype: `image/${safeFormat === 'jpeg' ? 'jpeg' : safeFormat}`,
    };
  }

  /**
   * Перекодирует набор загруженных изображений.
   * @param files — входные файлы
   * @returns безопасные файлы
   */
  async sanitizeUploadedImages(
    files?: Express.Multer.File[],
  ): Promise<Express.Multer.File[] | undefined> {
    if (!files?.length) {
      return files;
    }

    const sanitized: Express.Multer.File[] = [];
    for (const file of files) {
      sanitized.push(await this.sanitizeUploadedImage(file));
    }
    return sanitized;
  }
}
