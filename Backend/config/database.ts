import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import type { Options } from 'sequelize';

if (existsSync('.env')) loadEnvFile('.env');

function required(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Define ${key} no ambiente ou no ficheiro .env.`);
  return value;
}

const host = process.env.DB_HOST || '127.0.0.1';
const port = Number(process.env.DB_PORT || 3307);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('DB_PORT deve ser uma porta entre 1 e 65535.');
}

// A aplicação e o Sequelize CLI usam a mesma configuração.
const database: Options = {
  dialect: 'mysql',
  host,
  port,
  database: required('DB_NAME'),
  username: required('DB_USER'),
  password: required('DB_PASSWORD'),
  dialectOptions: {
    supportBigNumbers: true,
    bigNumberStrings: true,
    // Apenas para loopback ou para a rede privada de desenvolvimento do Compose.
    allowPublicKeyRetrieval: host === '127.0.0.1' || host === '::1' || process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true'
  },
  logging: false
};

export = database;
