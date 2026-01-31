import dotenv from 'dotenv';
import path from 'path';

// Load environment-specific .env file
const envFile = process.env.TEST_ENV || 'dev';
dotenv.config({ path: path.resolve(process.cwd(), `.env.${envFile}`) });

export interface EnvironmentConfig {
  baseUrl: string;
  timeout: number;
  retries: number;
  headers: Record<string, string>;
}

export const config: EnvironmentConfig = {
  baseUrl: process.env.API_BASE_URL || 'https://jsonplaceholder.typicode.com',
  timeout: parseInt(process.env.API_TIMEOUT || '10000'),
  retries: parseInt(process.env.API_RETRIES || '2'),
  headers: {
    'Content-Type': 'application/json',
    'User-Agent': 'API-Testing-Framework/1.0',
    ...(process.env.API_KEY && { 'Authorization': `Bearer ${process.env.API_KEY}` })
  }
};

export const getEnv = (key: string, defaultValue: string = ''): string => {
  return process.env[key] || defaultValue;
};
