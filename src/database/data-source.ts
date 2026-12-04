import 'dotenv/config';

import { DataSource } from 'typeorm';

const AppDataSource = new DataSource({
  type: 'mysql',

  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 3306),
  username: process.env.DB_USERNAME ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_DATABASE ?? 'yenya_db',

  entities: ['src/**/*.entity.ts'],
  migrations: ['src/migrations/*.ts'],

  migrationsTableName: 'migrations',

  synchronize: true,
  logging: true,
});

export default AppDataSource;
