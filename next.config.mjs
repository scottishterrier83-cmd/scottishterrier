/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep Next development output away from production build artifacts so a
  // build cannot remove route bundles from a running dev server.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  serverExternalPackages: ['@prisma/client', '@prisma/adapter-pg', 'pg'],
  poweredByHeader: false,
  reactStrictMode: true,
};
export default nextConfig;
