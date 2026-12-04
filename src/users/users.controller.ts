import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseInterceptors,
  UploadedFile,
  ParseIntPipe,
} from '@nestjs/common';

import { UsersService } from './users.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { QueryUserDto } from './dto/query-user.dto.js';
import { ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiFileUpload } from '../decorators/file-upload.decorator.js';
import { UploadedFileWithValidation } from '../decorators/uploaded-file.decorator.js';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  findAll(@Query() query: QueryUserDto) {
    return this.usersService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }

  @Post(':id/profile-image')
  @ApiFileUpload({
    fieldName: 'file',
    maxSize: 5 * 1024 * 1024,
  })
  @ApiConsumes('multipart/form-data')
  uploadProfileImage(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFileWithValidation({
      maxSize: 5 * 1024 * 1024,
      fileType: /^image\/(jpg|jpeg|png|webp)$/,
    })
    file: Express.Multer.File,
  ) {
    return this.usersService.uploadProfileImage(id, file);
  }

  @Delete(':id/profile-image')
  removeProfileImage(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.removeProfileImage(id);
  }
}
