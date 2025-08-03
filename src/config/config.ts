import z from 'zod';
import fs from 'fs';
import path from 'path';
import { config } from 'dotenv';

config({ path: '.env' });

if (!fs.existsSync(path.resolve('.env'))) {
  console.warn('No .env file found, using default environment variables.');
  process.exit(1);
}

const configSchema = z.object({
  PORT: z.string().default('3000'),
  DATABASE_URL: z.string().url(),
  ACCESS_TOKEN_SECRET: z.string().min(1),
  ACCESS_TOKEN_EXPIRES_IN: z.string().default('1h'),
  REFRESH_TOKEN_SECRET: z.string().min(1),
  REFRESH_TOKEN_EXPIRES_IN: z.string().default('1d'),
  SECRET_API_KEY: z.string().min(1),
});

const configServer = configSchema.safeParse(process.env);

if (!configServer.success) {
  console.error('Invalid environment variables:', configServer.error.format());
  console.error('Please check your .env file.', configServer.error);
  process.exit(1);
}
const envConfig = configServer.data;

export default envConfig;
