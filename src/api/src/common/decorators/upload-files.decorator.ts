import { applyDecorators, BadRequestException, UseInterceptors } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { randomUUID } from 'crypto';
import {
  ALLOWED_IMAGE_EXTENSIONS,
  ALLOWED_IMAGE_MIME_TYPES,
  IMAGE_MAX_BYTES,
  IMAGE_MAX_COUNT,
} from '../constants/security.constants';

export function UploadFiles(
  fieldName = 'images',
  maxCount = IMAGE_MAX_COUNT,
  baseUploadPath = './tmp/uploads',
) {
  return applyDecorators(
    UseInterceptors(
      FilesInterceptor(fieldName, maxCount, {
        limits: { fileSize: IMAGE_MAX_BYTES, files: maxCount },
        fileFilter: (_req, file, callback) => {
          const extension = extname(file.originalname || '').toLowerCase();
          const mimeAllowed = ALLOWED_IMAGE_MIME_TYPES.includes(
            file.mimetype as (typeof ALLOWED_IMAGE_MIME_TYPES)[number],
          );
          const extAllowed = ALLOWED_IMAGE_EXTENSIONS.includes(
            extension as (typeof ALLOWED_IMAGE_EXTENSIONS)[number],
          );

          if (!mimeAllowed || !extAllowed) {
            callback(new BadRequestException('Only jpeg, png and webp images are allowed'), false);
            return;
          }

          callback(null, true);
        },
        storage: diskStorage({
          destination: (req, file, callback) => {
            if (!req['uploadTempDir']) {
              req['uploadTempDir'] = randomUUID();
            }

            const uploadPath = `${baseUploadPath}/${req['uploadTempDir']}`;

            if (!existsSync(uploadPath)) {
              mkdirSync(uploadPath, { recursive: true });
            }

            callback(null, uploadPath);
          },
          filename: (_req, file, callback) => {
            const extension = extname(file.originalname || '').toLowerCase();
            const safeExtension = ALLOWED_IMAGE_EXTENSIONS.includes(
              extension as (typeof ALLOWED_IMAGE_EXTENSIONS)[number],
            )
              ? extension
              : '.jpg';
            callback(null, `${randomUUID()}${safeExtension}`);
          },
        }),
      }),
    ),
  );
}
