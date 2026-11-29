ALTER TABLE dogs ADD COLUMN litter_id INTEGER REFERENCES litters(id);
CREATE TABLE IF NOT EXISTS appointments (
 id INTEGER PRIMARY KEY, reference TEXT NOT NULL UNIQUE, enquiry_id INTEGER NOT NULL REFERENCES enquiries(id),
 preferred_dates TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Requested', private_note TEXT NOT NULL DEFAULT '',
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS parents (
 id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL, call_name TEXT NOT NULL DEFAULT '', sex TEXT NOT NULL DEFAULT '',
 dob TEXT, colour TEXT NOT NULL DEFAULT '', registration TEXT NOT NULL DEFAULT '', pedigree_json TEXT NOT NULL DEFAULT '[]',
 description_en TEXT NOT NULL DEFAULT '', description_fr TEXT NOT NULL DEFAULT '', photo TEXT,
 published INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE litters ADD COLUMN sire_id INTEGER REFERENCES parents(id);
ALTER TABLE litters ADD COLUMN dam_id INTEGER REFERENCES parents(id);
CREATE TABLE IF NOT EXISTS health_records (
 id INTEGER PRIMARY KEY, dog_id INTEGER REFERENCES dogs(id), parent_id INTEGER REFERENCES parents(id),
 record_type TEXT NOT NULL, label TEXT NOT NULL, value TEXT NOT NULL DEFAULT '', clinic TEXT NOT NULL DEFAULT '',
 record_date TEXT, next_due TEXT, document_path TEXT, issuer TEXT NOT NULL DEFAULT '',
 visibility TEXT NOT NULL DEFAULT 'Private' CHECK(visibility IN ('Private','Published')),
 microchip_visibility TEXT NOT NULL DEFAULT 'Hidden', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS development_updates (
 id INTEGER PRIMARY KEY, litter_id INTEGER REFERENCES litters(id), dog_id INTEGER REFERENCES dogs(id),
 stage TEXT NOT NULL, date TEXT NOT NULL, description_en TEXT NOT NULL DEFAULT '', description_fr TEXT NOT NULL DEFAULT '',
 media_json TEXT NOT NULL DEFAULT '[]', status TEXT NOT NULL DEFAULT 'Draft', publish_at TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS faqs (
 id INTEGER PRIMARY KEY, category TEXT NOT NULL, question_en TEXT NOT NULL, answer_en TEXT NOT NULL,
 question_fr TEXT NOT NULL DEFAULT '', answer_fr TEXT NOT NULL DEFAULT '', show_home INTEGER NOT NULL DEFAULT 0,
 published INTEGER NOT NULL DEFAULT 0, position INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS articles (
 id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, category TEXT NOT NULL, title_en TEXT NOT NULL, title_fr TEXT NOT NULL DEFAULT '',
 body_en TEXT NOT NULL DEFAULT '', body_fr TEXT NOT NULL DEFAULT '', reviewed_at TEXT, published INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS testimonials (
 id INTEGER PRIMARY KEY, display_name TEXT NOT NULL, quote TEXT NOT NULL, original_quote TEXT NOT NULL DEFAULT '', original_language TEXT NOT NULL DEFAULT 'en',
 translation TEXT NOT NULL DEFAULT '', permission_note TEXT NOT NULL, permission_date TEXT, dog_id INTEGER REFERENCES dogs(id),
 published INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS media (
 id INTEGER PRIMARY KEY, file_name TEXT NOT NULL, storage_path TEXT NOT NULL, alt_en TEXT NOT NULL DEFAULT '',
 alt_fr TEXT NOT NULL DEFAULT '', focal_x REAL NOT NULL DEFAULT .5, focal_y REAL NOT NULL DEFAULT .5,
 published INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS health_test_catalogue (
 id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, guidance TEXT NOT NULL DEFAULT 'Confirm with your veterinarian', active INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_faq_public ON faqs(published,position);
CREATE INDEX IF NOT EXISTS idx_health_visibility ON health_records(visibility);
CREATE INDEX IF NOT EXISTS idx_updates_public ON development_updates(status,publish_at);
INSERT OR IGNORE INTO health_test_catalogue(name,guidance) VALUES
 ('Von Willebrand Disease type III','Confirm with your veterinarian'),
 ('Craniomandibular Osteopathy','Confirm with your veterinarian'),
 ('Patellar luxation','Confirm with your veterinarian');
INSERT OR IGNORE INTO settings(key,value) VALUES
 ('business_name','SCOTTISH TERRIER COMPANY'),
 ('minimum_collection_age_weeks','8'),
 ('currency','USD'),
 ('health_disclaimer','Health information reflects examinations and tests carried out on the dates shown. A veterinary examination or screening result does not guarantee that a dog will never develop a health problem.');
INSERT INTO faqs(category,question_en,answer_en,question_fr,answer_fr,published,show_home,position)
 SELECT 'Buying a Scottish Terrier','How do I enquire about a dog?','Use the enquiry form on the dog’s profile. An enquiry does not purchase or reserve a dog.','Comment demander des informations sur un chien ?','Utilisez le formulaire du profil. Une demande ne constitue ni un achat ni une réservation.',1,1,1
 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='How do I enquire about a dog?');
INSERT INTO faqs(category,question_en,answer_en,published,show_home,position) SELECT 'Buying a Scottish Terrier','How can I find available puppies?','Browse the Available Dogs page and filter by availability. Published listings are managed by the owner.',1,1,2 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='How can I find available puppies?');
INSERT INTO faqs(category,question_en,answer_en,published,position) SELECT 'Buying a Scottish Terrier','Can I arrange a visit?','Use the visit request form to suggest two dates. The owner will contact you to discuss arrangements.',1,3 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='Can I arrange a visit?');
INSERT INTO faqs(category,question_en,answer_en,published,position) SELECT 'Buying a Scottish Terrier','How do I request additional photographs?','Please contact the owner and mention the dog’s name and listing reference.',1,4 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='How do I request additional photographs?');
INSERT INTO faqs(category,question_en,answer_en,published,position) SELECT 'Availability','What does Available mean?','The owner has manually marked the dog Available. Contact the owner to confirm current availability.',1,5 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='What does Available mean?');
INSERT INTO faqs(category,question_en,answer_en,published,position) SELECT 'Availability','What does Reserved mean?','The dog is marked Reserved by the owner. Enquiries are still welcome; contact the owner for current information.',1,6 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='What does Reserved mean?');
INSERT INTO faqs(category,question_en,answer_en,published,position) SELECT 'Availability','What happens when a puppy is sold?','Sold dogs leave active listings. The owner may choose to include a historical profile.',1,7 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='What happens when a puppy is sold?');
INSERT INTO faqs(category,question_en,answer_en,published,position) SELECT 'Availability','Can I enquire about future litters?','Yes. Enquire about a published litter or join the free waiting list. Joining does not reserve a puppy.',1,8 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='Can I enquire about future litters?');
INSERT INTO faqs(category,question_en,answer_en,published,position) SELECT 'Health','Are vaccination records provided?','Please contact the owner to discuss the information available for a specific dog.',1,9 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='Are vaccination records provided?');
INSERT INTO faqs(category,question_en,answer_en,published,position) SELECT 'Health','Are puppies examined by a veterinarian?','Please contact the owner to discuss the records available for a specific puppy.',1,10 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='Are puppies examined by a veterinarian?');
INSERT INTO faqs(category,question_en,answer_en,published,position) SELECT 'Health','What health information is available?','Published, dated health information and its evidence label appear on the relevant profile.',1,11 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='What health information is available?');
INSERT INTO faqs(category,question_en,answer_en,published,position) SELECT 'Collection and transportation','How does collection work?','Please contact the owner to discuss collection arrangements.',1,12 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='How does collection work?');
INSERT INTO faqs(category,question_en,answer_en,published,position) SELECT 'Collection and transportation','Is transportation available?','Please contact the owner to discuss this.',1,13 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='Is transportation available?');
INSERT INTO faqs(category,question_en,answer_en,published,position) SELECT 'Collection and transportation','What documents may be required?','Requirements depend on the circumstances. Please contact the owner and consult the relevant authorities.',1,14 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='What documents may be required?');
INSERT INTO faqs(category,question_en,answer_en,published,position) SELECT 'After purchase','What documents will I receive?','Please contact the owner to discuss documents for a specific dog.',1,15 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='What documents will I receive?');
INSERT INTO faqs(category,question_en,answer_en,published,position) SELECT 'After purchase','What information is provided for new owners?','Please contact the owner to discuss the information currently available.',1,16 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='What information is provided for new owners?');
INSERT INTO faqs(category,question_en,answer_en,published,position) SELECT 'After purchase','Can I receive guidance after taking a puppy home?','Please contact the owner to discuss this.',1,17 WHERE NOT EXISTS(SELECT 1 FROM faqs WHERE question_en='Can I receive guidance after taking a puppy home?');
INSERT INTO articles(slug,category,title_en,body_en,published) SELECT 'scottish-terrier-characteristics','Breed information','Scottish Terrier characteristics','The Scottish Terrier is a compact, short-legged terrier with a distinctive outline and a double coat. Individual dogs vary in temperament and needs. Spend time learning about the breed and discuss suitability with knowledgeable owners and veterinary professionals.',0 WHERE NOT EXISTS(SELECT 1 FROM articles WHERE slug='scottish-terrier-characteristics');
INSERT INTO articles(slug,category,title_en,body_en,published) SELECT 'coat-care','Care','Scottish Terrier coat care','Scottish Terriers have a harsh outer coat and dense undercoat. Their coat needs regular care; grooming approaches vary with coat and lifestyle. Ask an experienced groomer to show you an appropriate routine for your dog.',0 WHERE NOT EXISTS(SELECT 1 FROM articles WHERE slug='coat-care');
INSERT INTO articles(slug,category,title_en,body_en,published) SELECT 'breed-health-conversations','Health','Health conversations for Scottish Terrier owners','The Scottish Terrier Club of America lists breed testing recommendations that include von Willebrand Disease type III, craniomandibular osteopathy, and patellar evaluation. Scottie cramp and other health topics are discussed by the breed club. Screening and examinations provide information at a point in time; they do not guarantee future health. Ask your veterinarian which guidance applies to an individual dog. This draft must be reviewed by a veterinarian before publication.',0 WHERE NOT EXISTS(SELECT 1 FROM articles WHERE slug='breed-health-conversations');
INSERT INTO articles(slug,category,title_en,body_en,published) SELECT 'new-owner-preparation','New owner information','Preparing for a Scottish Terrier','Prepare a safe resting area, suitable food and water bowls, grooming tools, identification, and a plan for veterinary care. Introduce new experiences gradually and ask your veterinarian for age-appropriate preventive care advice. Adapt the home and daily routine to the individual puppy.',0 WHERE NOT EXISTS(SELECT 1 FROM articles WHERE slug='new-owner-preparation');
UPDATE articles SET body_en='The Scottish Terrier Club of America lists breed testing recommendations that include von Willebrand Disease type III, craniomandibular osteopathy, and patellar evaluation. Breed health resources also discuss Scottie cramp and a higher-than-average risk of bladder cancer. These conditions do not affect every dog. Screening and examinations provide information at a point in time; they do not guarantee future health. Ask your veterinarian which guidance applies to an individual dog. This draft must be reviewed by a veterinarian before publication.' WHERE slug='breed-health-conversations';
