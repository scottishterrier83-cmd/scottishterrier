import { DatabaseSync } from 'node:sqlite';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { normalizePostgresUrl } from '../lib/postgres-url.js';
import nextEnv from '@next/env';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

nextEnv.loadEnvConfig(process.cwd());
if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL to the target PostgreSQL database first.');

const sqlitePath = resolve(process.env.SQLITE_IMPORT_PATH || 'data/site.sqlite');
if (!existsSync(sqlitePath)) throw new Error(`SQLite file not found: ${sqlitePath}`);

const tables = [
  'settings', 'parents', 'litters', 'dogs', 'admin_sessions', 'enquiries', 'waitlist',
  'appointments', 'status_history', 'health_records', 'development_updates', 'faqs',
  'articles', 'testimonials', 'media', 'health_test_catalogue', 'dog_photos',
];
const sqlite = new DatabaseSync(sqlitePath, { readOnly: true });
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: normalizePostgresUrl(process.env.DATABASE_URL) }) });

try {
  await prisma.$transaction(async (tx) => {
    for (const table of tables) {
      const exists = sqlite.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(table);
      if (!exists) continue;
      const columns = sqlite.prepare(`PRAGMA table_info("${table}")`).all().map((column) => column.name);
      if (!columns.length) continue;
      const rows = sqlite.prepare(`SELECT * FROM "${table}"`).all();
      for (const row of rows) {
        const values = columns.map((column) => table === 'parents' && column === 'dog_id' ? null : row[column]);
        const placeholders = columns.map((_, index) => `$${index + 1}`).join(', ');
        const names = columns.map((column) => `"${column}"`).join(', ');
        await tx.$executeRawUnsafe(
          `INSERT INTO "${table}" (${names}) VALUES (${placeholders}) ON CONFLICT DO NOTHING`,
          ...values,
        );
      }
      console.log(`Imported ${rows.length} ${table} row(s).`);
    }
    if (tables.includes('parents')) {
      const parents = sqlite.prepare('SELECT id, dog_id FROM parents WHERE dog_id IS NOT NULL').all();
      for (const parent of parents) {
        await tx.$executeRawUnsafe('UPDATE parents SET dog_id=$1 WHERE id=$2 AND dog_id IS NULL', parent.dog_id, parent.id);
      }
    }
    for (const table of tables) {
      if (table === 'settings' || table === 'admin_sessions') continue;
      await tx.$queryRawUnsafe(
        `SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE((SELECT MAX(id) FROM "${table}"), 1), EXISTS(SELECT 1 FROM "${table}"))`,
      );
    }
  }, { timeout: 120000 });
  console.log('SQLite import complete. The SQLite source file was left unchanged.');
} finally {
  sqlite.close();
  await prisma.$disconnect();
}
