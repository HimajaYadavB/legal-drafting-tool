import 'dotenv/config';
import path from 'path';

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 4000),
  allowedOrigin: process.env.ALLOWED_ORIGIN ?? 'http://localhost:4200',
  jwtSecret: required('JWT_SECRET'),
  advocateUsername: required('ADVOCATE_USERNAME'),
  advocatePasswordHash: required('ADVOCATE_PASSWORD_HASH'),
  anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? '',
  dataDir: path.resolve(process.env.DATA_DIR ?? './data')
};

export const paths = {
  rawSamples: path.join(config.dataDir, 'raw-samples'),
  processed: path.join(config.dataDir, 'processed'),
  vectorDb: path.join(config.dataDir, 'vector-db', 'store.json')
};
