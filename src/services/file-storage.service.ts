import { Injectable, BadRequestException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { join, extname } from 'node:path';

@Injectable()
export class FileStorageService {
  private readonly uploadRoot = join(process.cwd(), 'uploads');

  async upload(
    file: Express.Multer.File,
    folder: string,
  ): Promise<{
    filename: string;
    url: string;
  }> {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    const extension = extname(file.originalname).toLowerCase();
    const filename = `${randomUUID()}${extension}`;

    const uploadPath = join(this.uploadRoot, folder);

    await mkdir(uploadPath, { recursive: true });

    await writeFile(join(uploadPath, filename), file.buffer);

    return {
      filename,
      url: `/uploads/${folder}/${filename}`,
    };
  }

  async delete(filePath: string | null): Promise<void> {
    if (!filePath) return;

    const relativePath = filePath.replace(/^\/uploads\//, '');
    const absolutePath = join(this.uploadRoot, relativePath);

    try {
      await unlink(absolutePath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw error;
      }
    }
  }
}
