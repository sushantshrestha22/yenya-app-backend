import {
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';

interface UploadedFileOptions {
  maxSize?: number;
  fileType?: RegExp;
}

export function UploadedFileWithValidation(options: UploadedFileOptions = {}) {
  const { maxSize = 5 * 1024 * 1024, fileType = /^image\/(jpeg|png|webp)$/ } =
    options;

  return UploadedFile(
    new ParseFilePipe({
      validators: [
        new MaxFileSizeValidator({
          maxSize,
        }),
        new FileTypeValidator({
          fileType,
        }),
      ],
    }),
  );
}
