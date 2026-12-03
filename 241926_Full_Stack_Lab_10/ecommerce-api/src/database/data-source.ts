import 'dotenv/config';
import { DataSource } from 'typeorm';
import { entities } from './entities';
import { InitialSchema1733184000000 } from './migrations/1733184000000-InitialSchema';

export const databaseOptions = {
  type: 'postgres' as const,
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'rafis_collection_lab10',
  entities,
  migrations: [InitialSchema1733184000000],
  synchronize: false,
};
export default new DataSource(databaseOptions);
