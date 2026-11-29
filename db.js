import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import nextEnv from '@next/env';
import { randomBytes } from 'node:crypto';
import { slugify } from './lib/utils.js';
import { normalizePostgresUrl } from './lib/postgres-url.js';

nextEnv.loadEnvConfig(process.cwd());
// The fallback lets Next compile server-rendered routes without a live database.
// Application startup still runs `prisma migrate deploy` against DATABASE_URL.
const connectionString = normalizePostgresUrl(process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL ?? 'postgresql://not-configured:not-configured@localhost:5432/scottish_terrier_company?schema=public');

const adapter = new PrismaPg({ connectionString });
const globalForPrisma = globalThis;
export const prisma = globalForPrisma.__stcPrisma ?? new PrismaClient({ adapter });
if (process.env.NODE_ENV !== 'production') globalForPrisma.__stcPrisma = prisma;

function toPostgres(sql) {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`).replace(/\bIS\s+(\$\d+)/gi, (_, parameter) => `IS NOT DISTINCT FROM ${parameter}`);
}

const insertTable = (sql) => sql.match(/^\s*INSERT\s+INTO\s+([a-z_]+)/i)?.[1]?.toLowerCase();
const tablesWithoutId = new Set(['settings', 'admin_sessions']);
const normalizeRows = (rows) => rows.map((row) => Object.fromEntries(
  Object.entries(row).map(([key, value]) => [key, typeof value === 'bigint' ? Number(value) : value]),
));

// Parameterized Prisma raw-query adapter retained while the route layer moves to async queries.
export const db = {
  prepare(sql) {
    const query = toPostgres(sql);
    return {
      async get(...params) {
        const rows = normalizeRows(await prisma.$queryRawUnsafe(query, ...params));
        return rows[0];
      },
      async all(...params) {
        return normalizeRows(await prisma.$queryRawUnsafe(query, ...params));
      },
      async run(...params) {
        const table = insertTable(sql);
        if (table && !tablesWithoutId.has(table) && !/\bRETURNING\b/i.test(sql)) {
          const rows = await prisma.$queryRawUnsafe(`${query.replace(/;\s*$/, '')} RETURNING id`, ...params);
          return { lastInsertRowid: Number(rows[0]?.id ?? 0), changes: rows.length };
        }
        const changes = await prisma.$executeRawUnsafe(query, ...params);
        return { lastInsertRowid: 0, changes };
      },
    };
  },
};

export async function setting(key, fallback = '') {
  return (await db.prepare('SELECT value FROM settings WHERE key=?').get(key))?.value ?? fallback;
}
export async function setSetting(key, value) {
  return db.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key, String(value));
}
export function makeRef(prefix) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const suffix = Array.from({ length: 4 }, () => alphabet[randomBytes(1)[0] % alphabet.length]).join('');
  return `${prefix}-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${suffix}`;
}
export { slugify };
