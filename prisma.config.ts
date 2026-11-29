import { defineConfig } from 'prisma/config';
import nextEnv from '@next/env';
import { normalizePostgresUrl } from './lib/postgres-url.js';

nextEnv.loadEnvConfig(process.cwd());

function migrationConnectionString() {
  const value = process.env.DATABASE_URL ?? process.env.DIRECT_URL ?? 'postgresql://not-configured:not-configured@localhost:5432/scottish_terrier_company?schema=public';
  const url = new URL(normalizePostgresUrl(value));
  // Keep Neon TLS required while omitting the node-postgres channel-binding
  // option from the Prisma schema-engine URL.
  url.searchParams.delete('channel_binding');
  return url.toString();
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: {
    url: migrationConnectionString(),
  },
});
