import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from './entities/user.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { QueryUserDto } from './dto/query-user.dto.js';
import { FileStorageService } from '../services/file-storage.service.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    private readonly fileStorageService: FileStorageService,
  ) {}

  // CREATE
  async create(createUserDto: CreateUserDto) {
    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 12);

    const user = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    return this.userRepository.save(user);
  }

  // FIND ALL
  async findAll(query: QueryUserDto) {
    try {
      const queryBuilder = this.userRepository.createQueryBuilder('user');

      if (query.search) {
        queryBuilder.where(
          'user.firstName ILIKE :search OR user.lastName ILIKE :search OR user.email ILIKE :search',
          { search: `%${query.search}%` },
        );
      }

      const [users, total] = await queryBuilder
        .skip((query.page - 1) * query.limit)
        .take(query.limit)
        .getManyAndCount();

      return {
        data: users,
        total,
        page: query.page,
        limit: query.limit,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to retrieve users');
    }
  }

  // FIND ONE
  async findOne(id: number) {
    const user = await this.userRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  // UPDATE
  async update(id: number, updateUserDto: UpdateUserDto) {
    const user = await this.findOne(id);

    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUser = await this.userRepository.findOne({
        where: { email: updateUserDto.email },
      });

      if (existingUser) {
        throw new ConflictException('Email already exists');
      }
    }

    const { password, ...otherFields } = updateUserDto;

    Object.assign(user, otherFields);

    if (password) {
      user.password = await bcrypt.hash(password, 12);
    }

    return this.userRepository.save(user);
  }

  // DELETE
  async remove(id: number) {
    const user = await this.findOne(id);

    if (user.profileImage) {
      await this.fileStorageService.delete(user.profileImage);
    }

    await this.userRepository.remove(user);

    return {
      message: 'User deleted successfully',
    };
  }

  // UPLOAD PROFILE IMAGE
  async uploadProfileImage(id: number, file: Express.Multer.File) {
    try {
      if (!file) {
        throw new BadRequestException('Profile image is required');
      }

      const user = await this.findOne(id);

      const uploadedFile = await this.fileStorageService.upload(file, 'users');

      // Delete previous image after successfully saving the new one
      if (user.profileImage) {
        await this.fileStorageService.delete(user.profileImage);
      }

      user.profileImage = uploadedFile.url;

      await this.userRepository.save(user);

      return {
        message: 'Profile image uploaded successfully',
        profileImage: uploadedFile.url,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to upload profile image');
    }
  }

  // DELETE PROFILE IMAGE
  async removeProfileImage(id: number) {
    const user = await this.findOne(id);

    if (!user.profileImage) {
      throw new NotFoundException('Profile image not found');
    }

    await this.fileStorageService.delete(user.profileImage);

    user.profileImage = null;

    await this.userRepository.save(user);

    return {
      message: 'Profile image deleted successfully',
    };
  }
}
