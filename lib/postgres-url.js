const sslModeAliases = new Set(['prefer', 'require', 'verify-ca']);

/** Preserve the current strict TLS behavior without triggering pg's alias warning. */
export function normalizePostgresUrl(value) {
  const url = new URL(value);
  const mode = url.searchParams.get('sslmode')?.toLowerCase();
  if (mode && sslModeAliases.has(mode)) url.searchParams.set('sslmode', 'verify-full');
  return url.toString();
}
