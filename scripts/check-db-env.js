import nextEnv from '@next/env';
import path from 'node:path';

nextEnv.loadEnvConfig(process.cwd());

const runtimeUrl = process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL;
const migrationUrl = process.env.DATABASE_URL ?? process.env.DIRECT_URL;
const requestedMode = process.argv[2];
const production = requestedMode === 'production' || (requestedMode !== 'development' && process.env.NODE_ENV === 'production');
const errors = [];

if (!runtimeUrl) {
  errors.push('Set DATABASE_URL_POOLED or DATABASE_URL to the PostgreSQL runtime connection.');
}

if (!migrationUrl) {
  errors.push('Set DATABASE_URL (direct PostgreSQL URL) for Prisma migrations.');
}

for (const [key, value] of [['runtime connection', runtimeUrl], ['migration connection', migrationUrl]]) {
  if (!value) continue;
  try {
    const parsed = new URL(value);
    if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) errors.push(`The ${key} must use PostgreSQL.`);
  } catch {
    errors.push(`The ${key} is not a valid URL.`);
  }
}

if (runtimeUrl?.includes('-pooler.') && migrationUrl?.includes('-pooler.')) {
  errors.push('DATABASE_URL must use the direct database host for Prisma migrations; use DATABASE_URL_POOLED for app traffic.');
}

if (production) {
  const [nodeMajor, nodeMinor] = process.versions.node.split('.').map(Number);
  if (!((nodeMajor === 22 && nodeMinor >= 12) || nodeMajor === 24)) {
    errors.push('Use Node.js 22.12 LTS or Node.js 24 LTS; this Prisma 7 app is not production-tested on the current Node release.');
  }
  if (!process.env.SITE_URL) errors.push('Set SITE_URL to the public HTTPS site origin.');
  else {
    try {
      const site = new URL(process.env.SITE_URL);
      if (site.protocol !== 'https:' || site.pathname !== '/' || site.search || site.hash) {
        errors.push('SITE_URL must be an HTTPS origin only, such as https://example.com.');
      }
    } catch {
      errors.push('SITE_URL must be a valid HTTPS origin.');
    }
  }
  if ((process.env.SESSION_SECRET || '').length < 32) errors.push('Set SESSION_SECRET to at least 32 characters.');
  if (!process.env.ADMIN_USERNAME?.trim()) errors.push('Set ADMIN_USERNAME for the private admin login.');
  if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/i.test(process.env.ADMIN_PASSWORD_HASH || '')) {
    errors.push('Set ADMIN_PASSWORD_HASH to a valid scrypt hash (salt:hash).');
  }
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD || !process.env.OWNER_EMAIL || !process.env.MAIL_FROM) {
    errors.push('Configure SMTP_HOST, SMTP_USER, SMTP_PASSWORD (Gmail App Password), OWNER_EMAIL, and MAIL_FROM so website enquiries can be emailed to the owner.');
  }
  const fileStorageDriver = (process.env.FILE_STORAGE_DRIVER || 'local').toLowerCase();
  if (!['local', 'neon'].includes(fileStorageDriver)) errors.push('FILE_STORAGE_DRIVER must be either local or neon.');
  if (fileStorageDriver === 'neon') {
    for (const key of ['AWS_ENDPOINT_URL_S3', 'AWS_REGION', 'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'NEON_PRIVATE_BUCKET']) {
      if (!process.env[key]) errors.push(`Set ${key} for Neon Object Storage.`);
    }
    const publicBucket = process.env.NEON_PUBLIC_BUCKET || process.env.S3_BUCKET;
    if (!publicBucket) errors.push('Set S3_BUCKET or NEON_PUBLIC_BUCKET for public dog photos.');
    if (publicBucket && process.env.NEON_PRIVATE_BUCKET && publicBucket === process.env.NEON_PRIVATE_BUCKET) {
      errors.push('Use separate Neon buckets for public dog photos and private health documents.');
    }
    if (process.env.AWS_ENDPOINT_URL_S3) {
      try {
        if (new URL(process.env.AWS_ENDPOINT_URL_S3).protocol !== 'https:') errors.push('AWS_ENDPOINT_URL_S3 must be the HTTPS storage endpoint for your Neon branch.');
      } catch {
        errors.push('AWS_ENDPOINT_URL_S3 must be a valid Neon storage endpoint URL.');
      }
    }
  }
  const publicUploads = fileStorageDriver === 'local' ? process.env.PUBLIC_UPLOADS_DIR : null;
  const privateHealth = fileStorageDriver === 'local' ? process.env.PRIVATE_HEALTH_DIR : null;
  if (fileStorageDriver === 'local' && !publicUploads) errors.push('Set PUBLIC_UPLOADS_DIR to a persistent disk directory for public dog photos, or use FILE_STORAGE_DRIVER=neon.');
  if (fileStorageDriver === 'local' && !privateHealth) errors.push('Set PRIVATE_HEALTH_DIR to a persistent private disk directory for health documents, or use FILE_STORAGE_DRIVER=neon.');
  if (publicUploads && privateHealth) {
    const publicPath = path.resolve(publicUploads);
    const privatePath = path.resolve(privateHealth);
    const isWithin = (parent, child) => {
      const relative = path.relative(parent, child);
      return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
    };
    if (isWithin(publicPath, privatePath) || isWithin(privatePath, publicPath)) {
      errors.push('PUBLIC_UPLOADS_DIR and PRIVATE_HEALTH_DIR must be separate, non-overlapping directories.');
    }
  }
}

if (errors.length) {
  console.error(`Environment preflight failed:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

