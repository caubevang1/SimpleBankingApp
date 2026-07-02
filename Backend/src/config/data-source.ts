import { config } from 'dotenv';
import { DataSource, DataSourceOptions } from 'typeorm';

config();

// Dùng chung cho app (TypeOrmModule) và TypeORM CLI (migration).
// synchronize: false — schema chỉ thay đổi qua migration, không auto-sync
// để tránh mất dữ liệu và kiểm soát được mọi thay đổi.
export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  username: process.env.DB_USERNAME ?? 'banking',
  password: process.env.DB_PASSWORD ?? 'banking_secret',
  database: process.env.DB_NAME ?? 'banking',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../migrations/*{.ts,.js}'],
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
};

export const AppDataSource = new DataSource(dataSourceOptions);
