import { applyDecorators, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';
import { memoryStorage } from 'multer';

interface FileUploadOptions {
  fieldName?: string;
  maxSize?: number;
}

export function ApiFileUpload(options: FileUploadOptions = {}) {
  const { fieldName = 'file', maxSize = 5 * 1024 * 1024 } = options;

  return applyDecorators(
    ApiConsumes('multipart/form-data'),

    ApiBody({
      schema: {
        type: 'object',
        properties: {
          [fieldName]: {
            type: 'string',
            format: 'binary',
          },
        },
        required: [fieldName],
      },
    }),

    UseInterceptors(
      FileInterceptor(fieldName, {
        storage: memoryStorage(),
        limits: {
          fileSize: maxSize,
        },
      }),
    ),
  );
}
