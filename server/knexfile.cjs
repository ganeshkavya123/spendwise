const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const required = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];

for (const key of required) {
  if (process.env[key] === undefined || process.env[key] === '') {
    console.error(
      `Missing ${key}. Copy server/.env.example to server/.env and set your local PostgreSQL credentials.`,
    );
    process.exit(1);
  }
}

/** @type {import('knex').Knex.Config} */
const config = {
  client: 'pg',
  connection: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  },
  pool: { min: 0, max: 10 },
  migrations: {
    directory: path.join(__dirname, 'src/migrations'),
    tableName: 'knex_migrations',
    extension: 'ts',
    loadExtensions: ['.ts'],
  },
  seeds: {
    directory: path.join(__dirname, 'src/seeds'),
    extension: 'ts',
    loadExtensions: ['.ts'],
  },
};

module.exports = config;
