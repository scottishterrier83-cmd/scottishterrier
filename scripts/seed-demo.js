import nextEnv from '@next/env';

nextEnv.loadEnvConfig(process.cwd());

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to create demonstration records in production.');
  process.exit(1);
}

const { db, prisma } = await import('../db.js');
const dogs = [
  {
    reference: 'DEMO-STC-D-0001', slug: 'demo-fig', name: 'Fig — demo preview', sex: 'Female',
    dob: '2025-06-12', colour: 'Brindle', status: 'Available', featured: 1, price_cents: 180000,
    expected_ready: null,
    description_en: 'Fictional preview listing used to demonstrate the website. This is not a real dog or an actual offer.',
    description_fr: 'Annonce fictive de démonstration. Il ne s’agit pas d’un chien réel ni d’une offre réelle.',
  },
  {
    reference: 'DEMO-STC-D-0002', slug: 'demo-moss', name: 'Moss — demo preview', sex: 'Male',
    dob: '2025-08-27', colour: 'Black', status: 'Reserved', featured: 0, price_cents: 165000,
    expected_ready: null,
    description_en: 'Fictional preview listing used to demonstrate the website. This is not a real dog or an actual offer.',
    description_fr: 'Annonce fictive de démonstration. Il ne s’agit pas d’un chien réel ni d’une offre réelle.',
  },
  {
    reference: 'DEMO-STC-D-0003', slug: 'demo-clover', name: 'Clover — demo preview', sex: 'Female',
    dob: null, colour: 'Wheaten', status: 'Upcoming', featured: 0, price_cents: null,
    expected_ready: '2026-12-15',
    description_en: 'Fictional upcoming listing for preview only. Dates and details are examples, not a real litter or offer.',
    description_fr: 'Annonce fictive à venir pour aperçu uniquement. Les dates et détails sont des exemples.',
  },
];

try {
  for (const dog of dogs) {
    const result = await db.prepare(`
      INSERT INTO dogs(reference,slug,name,sex,dob,dob_estimated,colour,price_cents,currency,location,
        description_en,description_fr,status,published,featured,expected_ready,is_demo)
      VALUES(?,?,?,?,?,0,?,?, 'USD','Preview sample',?,?,?,1,?,?,1)
      ON CONFLICT(reference) DO UPDATE SET slug=excluded.slug,name=excluded.name,sex=excluded.sex,
        dob=excluded.dob,colour=excluded.colour,price_cents=excluded.price_cents,currency=excluded.currency,
        location=excluded.location,description_en=excluded.description_en,description_fr=excluded.description_fr,
        status=excluded.status,published=1,featured=excluded.featured,expected_ready=excluded.expected_ready,is_demo=1
    `).run(dog.reference,dog.slug,dog.name,dog.sex,dog.dob,dog.colour,dog.price_cents,dog.description_en,dog.description_fr,dog.status,dog.featured,dog.expected_ready);
    const id = result.lastInsertRowid || (await db.prepare('SELECT id FROM dogs WHERE reference=?').get(dog.reference)).id;
    await db.prepare(`INSERT INTO status_history(dog_id,status)
      SELECT ?,? WHERE NOT EXISTS(SELECT 1 FROM status_history WHERE dog_id=? AND status=?)`).run(id,dog.status,id,dog.status);
  }

  await db.prepare(`
    INSERT INTO litters(reference,slug,label,status,description_en,published,is_demo)
    VALUES(?,?,?,?,?,1,1)
    ON CONFLICT(reference) DO UPDATE SET slug=excluded.slug,label=excluded.label,status=excluded.status,
      description_en=excluded.description_en,published=1,is_demo=1
  `).run('DEMO-STC-L-0001','demo-fictional-litter','Fictional demo litter — preview only','Planned',
    'DEMO PREVIEW — fictional example only. No pregnancy is confirmed and this is not an actual litter.');

  console.log('Published 3 clearly marked fictional preview dogs and 1 preview litter. Run npm run demo:remove to remove them.');
} finally {
  await prisma.$disconnect();
}
