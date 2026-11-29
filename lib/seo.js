export const siteName = 'Scottish Terrier Company';

export function siteOrigin() {
  try {
    return new URL(process.env.SITE_URL || 'http://localhost:3000').origin;
  } catch {
    return 'http://localhost:3000';
  }
}

export function searchDescription(value, fallback) {
  const text = String(value || fallback || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= 160) return text;
  return `${text.slice(0, 157).trimEnd()}…`;
}
