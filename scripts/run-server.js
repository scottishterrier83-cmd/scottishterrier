const mode=process.argv[2]==='development'?'development':'production';
process.env.NODE_ENV=mode;
process.env.NEXT_DIST_DIR=mode==='development'?'.next-dev':'.next';
await import('../server.mjs');
