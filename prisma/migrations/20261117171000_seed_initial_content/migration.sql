INSERT INTO settings (key, value) VALUES
  ('business_name', 'SCOTTISH TERRIER COMPANY'),
  ('minimum_collection_age_weeks', '8'),
  ('currency', 'USD'),
  ('health_disclaimer', 'Health information reflects examinations and tests carried out on the dates shown. A veterinary examination or screening result does not guarantee that a dog will never develop a health problem.')
ON CONFLICT (key) DO NOTHING;

INSERT INTO health_test_catalogue (name, guidance) VALUES
  ('Von Willebrand Disease type III', 'Confirm with your veterinarian'),
  ('Craniomandibular Osteopathy', 'Confirm with your veterinarian'),
  ('Patellar luxation', 'Confirm with your veterinarian')
ON CONFLICT (name) DO NOTHING;

INSERT INTO faqs (category, question_en, answer_en, question_fr, answer_fr, published, show_home, position) VALUES
  ('Buying a Scottish Terrier', 'How do I enquire about a dog?', 'Use the enquiry form on the dog’s profile. An enquiry does not purchase or reserve a dog.', 'Comment demander des informations sur un chien ?', 'Utilisez le formulaire du profil. Une demande ne constitue ni un achat ni une réservation.', 1, 1, 1),
  ('Buying a Scottish Terrier', 'How can I find available puppies?', 'Browse the Available Dogs page and filter by availability. Published listings are managed by the owner.', '', '', 1, 1, 2),
  ('Buying a Scottish Terrier', 'Can I arrange a visit?', 'Use the visit request form to suggest two dates. The owner will contact you to discuss arrangements.', '', '', 1, 0, 3),
  ('Buying a Scottish Terrier', 'How do I request additional photographs?', 'Please contact the owner and mention the dog’s name and listing reference.', '', '', 1, 0, 4),
  ('Availability', 'What does Available mean?', 'The owner has manually marked the dog Available. Contact the owner to confirm current availability.', '', '', 1, 0, 5),
  ('Availability', 'What does Reserved mean?', 'The dog is marked Reserved by the owner. Enquiries are still welcome; contact the owner for current information.', '', '', 1, 0, 6),
  ('Availability', 'What happens when a puppy is sold?', 'Sold dogs leave active listings. The owner may choose to include a historical profile.', '', '', 1, 0, 7),
  ('Availability', 'Can I enquire about future litters?', 'Yes. Enquire about a published litter or join the free waiting list. Joining does not reserve a puppy.', '', '', 1, 0, 8),
  ('Health', 'Are vaccination records provided?', 'Please contact the owner to discuss the information available for a specific dog.', '', '', 1, 0, 9),
  ('Health', 'Are puppies examined by a veterinarian?', 'Please contact the owner to discuss the records available for a specific puppy.', '', '', 1, 0, 10),
  ('Health', 'What health information is available?', 'Published, dated health information and its evidence label appear on the relevant profile.', '', '', 1, 0, 11),
  ('Collection and transportation', 'How does collection work?', 'Please contact the owner to discuss collection arrangements.', '', '', 1, 0, 12),
  ('Collection and transportation', 'Is transportation available?', 'Please contact the owner to discuss this.', '', '', 1, 0, 13),
  ('Collection and transportation', 'What documents may be required?', 'Requirements depend on the circumstances. Please contact the owner and consult the relevant authorities.', '', '', 1, 0, 14),
  ('After purchase', 'What documents will I receive?', 'Please contact the owner to discuss documents for a specific dog.', '', '', 1, 0, 15),
  ('After purchase', 'What information is provided for new owners?', 'Please contact the owner to discuss the information currently available.', '', '', 1, 0, 16),
  ('After purchase', 'Can I receive guidance after taking a puppy home?', 'Please contact the owner to discuss this.', '', '', 1, 0, 17);

INSERT INTO articles (slug, category, title_en, body_en, published) VALUES
  ('scottish-terrier-characteristics', 'Breed information', 'Scottish Terrier characteristics', 'The Scottish Terrier is a compact, short-legged terrier with a distinctive outline and a double coat. Individual dogs vary in temperament and needs. Spend time learning about the breed and discuss suitability with knowledgeable owners and veterinary professionals.', 0),
  ('coat-care', 'Care', 'Scottish Terrier coat care', 'Scottish Terriers have a harsh outer coat and dense undercoat. Their coat needs regular care; grooming approaches vary with coat and lifestyle. Ask an experienced groomer to show you an appropriate routine for your dog.', 0),
  ('breed-health-conversations', 'Health', 'Health conversations for Scottish Terrier owners', 'The Scottish Terrier Club of America lists breed testing recommendations that include von Willebrand Disease type III, craniomandibular osteopathy, and patellar evaluation. Breed health resources also discuss Scottie cramp and a higher-than-average risk of bladder cancer. These conditions do not affect every dog. Screening and examinations provide information at a point in time; they do not guarantee future health. Ask your veterinarian which guidance applies to an individual dog. This draft must be reviewed by a veterinarian before publication.', 0),
  ('new-owner-preparation', 'New owner information', 'Preparing for a Scottish Terrier', 'Prepare a safe resting area, suitable food and water bowls, grooming tools, identification, and a plan for veterinary care. Introduce new experiences gradually and ask your veterinarian for age-appropriate preventive care advice. Adapt the home and daily routine to the individual puppy.', 0)
ON CONFLICT (slug) DO NOTHING;
