import fs from 'node:fs/promises';
import path from 'node:path';
import nextEnv from '@next/env';
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

nextEnv.loadEnvConfig(process.cwd());

const root = process.cwd();
const publicUploadsDir = path.resolve(process.env.PUBLIC_UPLOADS_DIR || path.join(root, 'public', 'uploads'));
const privateHealthDir = path.resolve(process.env.PRIVATE_HEALTH_DIR || path.join(root, 'private', 'health'));
export const fileStorageDriver = (process.env.FILE_STORAGE_DRIVER || 'local').toLowerCase();
export const neonStorageEnabled = fileStorageDriver === 'neon';
const endpoint = process.env.AWS_ENDPOINT_URL_S3;
const region = process.env.AWS_REGION || 'us-east-1';
const publicBucket = process.env.NEON_PUBLIC_BUCKET || process.env.S3_BUCKET;
const privateBucket = process.env.NEON_PRIVATE_BUCKET;

const client = neonStorageEnabled && endpoint && publicBucket && privateBucket && process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
  ? new S3Client({
      region,
      endpoint,
      forcePathStyle: true,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    })
  : null;

export function fileStorageConfigErrors() {
  const errors = [];
  if (!['local', 'neon'].includes(fileStorageDriver)) errors.push('FILE_STORAGE_DRIVER must be either local or neon.');
  if (fileStorageDriver === 'neon') {
    for (const [key, value] of [
      ['AWS_ENDPOINT_URL_S3', endpoint],
      ['AWS_REGION', process.env.AWS_REGION],
      ['AWS_ACCESS_KEY_ID', process.env.AWS_ACCESS_KEY_ID],
      ['AWS_SECRET_ACCESS_KEY', process.env.AWS_SECRET_ACCESS_KEY],
      ['NEON_PUBLIC_BUCKET or S3_BUCKET', publicBucket],
      ['NEON_PRIVATE_BUCKET', privateBucket],
    ]) if (!value) errors.push(`Set ${key} for Neon Object Storage.`);
    if (publicBucket && privateBucket && publicBucket === privateBucket) errors.push('Use separate Neon buckets for public dog photos and private health documents.');
    if (endpoint) {
      try {
        const url = new URL(endpoint);
        if (url.protocol !== 'https:') errors.push('AWS_ENDPOINT_URL_S3 must be the HTTPS storage endpoint for your Neon branch.');
      } catch {
        errors.push('AWS_ENDPOINT_URL_S3 must be a valid Neon storage endpoint URL.');
      }
    }
  }
  return errors;
}

function requireClient() {
  if (!client) throw new Error('Neon Object Storage is enabled but its endpoint, bucket names, or credentials are missing.');
  return client;
}

function encodedKey(key) {
  return key.split('/').map(encodeURIComponent).join('/');
}

function publicObjectUrl(key) {
  const base = endpoint.endsWith('/') ? endpoint : `${endpoint}/`;
  return new URL(`${encodeURIComponent(publicBucket)}/${encodedKey(key)}`, base).toString();
}

function publicObjectKey(url) {
  try {
    const parsed = new URL(url, 'http://local.invalid');
    if (parsed.origin === 'http://local.invalid' && parsed.pathname === '/api/public/image') {
      const key = parsed.searchParams.get('key');
      return isPublicDogKey(key) ? key : null;
    }
  } catch {}
  try {
    const parsed = new URL(url);
    const base = new URL(endpoint);
    if (parsed.origin !== base.origin) return null;
    const prefix = `/${encodeURIComponent(publicBucket)}/`;
    if (!parsed.pathname.startsWith(prefix)) return null;
    return parsed.pathname.slice(prefix.length).split('/').map(decodeURIComponent).join('/');
  } catch {
    return null;
  }
}

function isPublicDogKey(key) {
  return typeof key === 'string' && /^dogs\/[a-zA-Z0-9][a-zA-Z0-9._-]*\.(?:webp|jpe?g|png|avif)$/i.test(key);
}

export function publicDogPhotoUrl(storedPath) {
  const value = String(storedPath || '');
  const key = publicObjectKey(value);
  return key && isPublicDogKey(key) ? `/api/public/image?key=${encodeURIComponent(key)}` : value;
}

export async function getPublicDogPhoto(key) {
  if (!neonStorageEnabled || !isPublicDogKey(key)) return null;
  return requireClient().send(new GetObjectCommand({ Bucket: publicBucket, Key: key }));
}

function localPathForUpload(base, key) {
  const target = path.resolve(base, ...key.split('/'));
  if (!target.startsWith(`${base}${path.sep}`)) throw new Error('Invalid storage object key.');
  return target;
}

export async function storeDogPhoto(key, body) {
  if (neonStorageEnabled) {
    await requireClient().send(new PutObjectCommand({ Bucket: publicBucket, Key: key, Body: body, ContentType: 'image/webp', CacheControl: 'public, max-age=31536000, immutable' }));
    return `/api/public/image?key=${encodeURIComponent(key)}`;
  }
  const target = localPathForUpload(publicUploadsDir, key);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, body, { flag: 'wx' });
  return `/uploads/${key.split('/').map(encodeURIComponent).join('/')}`;
}

export async function deleteDogPhoto(storedPath) {
  if (neonStorageEnabled) {
    const key = publicObjectKey(storedPath);
    if (key) await requireClient().send(new DeleteObjectCommand({ Bucket: publicBucket, Key: key }));
    return;
  }
  let key;
  try {
    const url = new URL(storedPath, 'http://local.invalid');
    if (url.origin !== 'http://local.invalid' || !url.pathname.startsWith('/uploads/')) return;
    key = url.pathname.slice('/uploads/'.length).split('/').map(decodeURIComponent).join('/');
  } catch {
    return;
  }
  await fs.rm(localPathForUpload(publicUploadsDir, key), { force: true });
}

export async function deleteHealthDocument(stored) {
  const value = String(stored || '');
  if (!value) return;
  if (value.startsWith('neon://')) {
    if (!neonStorageEnabled) return;
    const objectPath = value.slice('neon://'.length);
    const slash = objectPath.indexOf('/');
    if (slash < 1 || objectPath.slice(0, slash) !== privateBucket) return;
    await requireClient().send(new DeleteObjectCommand({ Bucket: privateBucket, Key: objectPath.slice(slash + 1) }));
    return;
  }
  const filePath = localHealthDocumentPath(value);
  if (filePath) await fs.rm(filePath, { force: true });
}

export async function storeHealthDocument(key, body, contentType) {
  if (neonStorageEnabled) {
    await requireClient().send(new PutObjectCommand({ Bucket: privateBucket, Key: key, Body: body, ContentType: contentType, CacheControl: 'private, no-store' }));
    return `neon://${privateBucket}/${key}`;
  }
  const target = localPathForUpload(privateHealthDir, key);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, body, { flag: 'wx' });
  return `private/health/${key}`;
}

export function localHealthDocumentPath(stored) {
  const value = String(stored || '');
  if (!/^private[\\/]health[\\/][^\\/]+$/.test(value)) return null;
  const filename = path.basename(value.replaceAll('\\', '/'));
  const file = path.resolve(privateHealthDir, filename);
  return file.startsWith(`${privateHealthDir}${path.sep}`) ? file : null;
}

export async function getHealthDocument(stored) {
  const value = String(stored || '');
  if (value.startsWith('neon://')) {
    if (!neonStorageEnabled) return null;
    const objectPath = value.slice('neon://'.length);
    const slash = objectPath.indexOf('/');
    if (slash < 1 || objectPath.slice(0, slash) !== privateBucket) return null;
    return requireClient().send(new GetObjectCommand({ Bucket: privateBucket, Key: objectPath.slice(slash + 1) }));
  }
  const filePath = localHealthDocumentPath(value);
  if (!filePath) return null;
  try {
    await fs.access(filePath);
    return { filePath };
  } catch {
    return null;
  }
}
