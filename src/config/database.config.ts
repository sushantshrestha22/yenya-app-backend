import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const databaseConfig = (
  config: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'mysql',

  host: config.get<string>('DB_HOST', 'localhost'),
  port: config.get<number>('DB_PORT', 3306),
  username: config.get<string>('DB_USERNAME', 'root'),
  password: config.get<string>('DB_PASSWORD', ''),
  database: config.get<string>('DB_DATABASE', 'yenya_db'),

  autoLoadEntities: true,
  migrations: ['src/migrations/*.ts'],

  // Never enable synchronize in production
  synchronize: false,

  logging: config.get<string>('NODE_ENV') === 'development',

  retryAttempts: 5,
  retryDelay: 3000,

  extra: {
    connectionLimit: 10,
  },
});
