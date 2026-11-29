if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to remove demonstration records in production.');
  process.exit(1);
}

const { prisma } = await import('../db.js');
try {
  await prisma.$transaction(async (tx) => {
    await tx.$executeRawUnsafe("DELETE FROM appointments WHERE enquiry_id IN (SELECT id FROM enquiries WHERE reference LIKE 'DEMO-%')");
    await tx.$executeRawUnsafe("DELETE FROM enquiries WHERE reference LIKE 'DEMO-%'");
    await tx.$executeRawUnsafe("DELETE FROM waitlist WHERE reference LIKE 'DEMO-%'");
    await tx.$executeRawUnsafe('DELETE FROM development_updates WHERE dog_id IN (SELECT id FROM dogs WHERE is_demo=1) OR litter_id IN (SELECT id FROM litters WHERE is_demo=1)');
    await tx.$executeRawUnsafe('DELETE FROM health_records WHERE dog_id IN (SELECT id FROM dogs WHERE is_demo=1)');
    await tx.$executeRawUnsafe('DELETE FROM status_history WHERE dog_id IN (SELECT id FROM dogs WHERE is_demo=1)');
    await tx.$executeRawUnsafe('DELETE FROM dogs WHERE is_demo=1');
    await tx.$executeRawUnsafe('DELETE FROM litters WHERE is_demo=1');
  });
  console.log('Removed all DEMO DATA records.');
} finally {
  await prisma.$disconnect();
}
