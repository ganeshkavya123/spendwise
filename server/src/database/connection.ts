import dotenv from 'dotenv';
import path from 'path';
import knex, { Knex } from 'knex';
import { types } from 'pg';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const required = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'] as const;

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(
      `Missing ${key}. Copy server/.env.example to server/.env and set your local PostgreSQL credentials.`,
    );
  }
}

types.setTypeParser(1082, (value) => value);
types.setTypeParser(1700, (value) => Math.round(Number(value) * 100) / 100);
types.setTypeParser(20, (value) => Number(value));

export const db: Knex = knex({
  client: 'pg',
  connection: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  },
  pool: { min: 0, max: 10 },
});
