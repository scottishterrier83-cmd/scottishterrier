-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "settings" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL DEFAULT '',

    CONSTRAINT "settings_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "dogs" (
    "id" SERIAL NOT NULL,
    "reference" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sex" TEXT NOT NULL DEFAULT '',
    "dob" TEXT,
    "dob_estimated" INTEGER NOT NULL DEFAULT 0,
    "colour" TEXT NOT NULL DEFAULT '',
    "price_cents" INTEGER,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "location" TEXT NOT NULL DEFAULT '',
    "description_en" TEXT NOT NULL DEFAULT '',
    "description_fr" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'Upcoming',
    "published" INTEGER NOT NULL DEFAULT 0,
    "archived" INTEGER NOT NULL DEFAULT 0,
    "show_history" INTEGER NOT NULL DEFAULT 0,
    "featured" INTEGER NOT NULL DEFAULT 0,
    "expected_ready" TEXT,
    "photo" TEXT,
    "focal_x" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "focal_y" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,
    "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,
    "registration" TEXT NOT NULL DEFAULT '',
    "photo_alt_en" TEXT NOT NULL DEFAULT '',
    "photo_alt_fr" TEXT NOT NULL DEFAULT '',
    "is_demo" INTEGER NOT NULL DEFAULT 0,
    "litter_id" INTEGER,
    "sire_id" INTEGER,
    "dam_id" INTEGER,

    CONSTRAINT "dogs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "litters" (
    "id" SERIAL NOT NULL,
    "reference" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Planned',
    "description_en" TEXT NOT NULL DEFAULT '',
    "description_fr" TEXT NOT NULL DEFAULT '',
    "expected_birth" TEXT,
    "actual_birth" TEXT,
    "expected_count" INTEGER,
    "actual_count" INTEGER,
    "published" INTEGER NOT NULL DEFAULT 0,
    "show_history" INTEGER NOT NULL DEFAULT 0,
    "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,
    "is_demo" INTEGER NOT NULL DEFAULT 0,
    "sire_id" INTEGER,
    "dam_id" INTEGER,

    CONSTRAINT "litters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enquiries" (
    "id" SERIAL NOT NULL,
    "reference" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'General',
    "dog_id" INTEGER,
    "litter_id" INTEGER,
    "snapshot" TEXT NOT NULL DEFAULT '{}',
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL DEFAULT '',
    "location" TEXT NOT NULL DEFAULT '',
    "method" TEXT NOT NULL DEFAULT '',
    "message" TEXT NOT NULL DEFAULT '',
    "consent_version" TEXT NOT NULL,
    "consent_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,
    "status" TEXT NOT NULL DEFAULT 'New',
    "private_note" TEXT NOT NULL DEFAULT '',
    "needs_review" INTEGER NOT NULL DEFAULT 0,
    "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,

    CONSTRAINT "enquiries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "waitlist" (
    "id" SERIAL NOT NULL,
    "reference" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL DEFAULT '',
    "location" TEXT NOT NULL,
    "gender" TEXT NOT NULL DEFAULT '',
    "colour" TEXT NOT NULL DEFAULT '',
    "litter_id" INTEGER,
    "message" TEXT NOT NULL DEFAULT '',
    "consent_version" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'New',
    "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,
    "litter_preference" TEXT NOT NULL DEFAULT 'No preference',

    CONSTRAINT "waitlist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_sessions" (
    "token_hash" TEXT NOT NULL,
    "expires_at" BIGINT NOT NULL,

    CONSTRAINT "admin_sessions_pkey" PRIMARY KEY ("token_hash")
);

-- CreateTable
CREATE TABLE "status_history" (
    "id" SERIAL NOT NULL,
    "dog_id" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "changed_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,

    CONSTRAINT "status_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "appointments" (
    "id" SERIAL NOT NULL,
    "reference" TEXT NOT NULL,
    "enquiry_id" INTEGER NOT NULL,
    "preferred_dates" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Requested',
    "private_note" TEXT NOT NULL DEFAULT '',
    "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,

    CONSTRAINT "appointments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parents" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "call_name" TEXT NOT NULL DEFAULT '',
    "sex" TEXT NOT NULL DEFAULT '',
    "dob" TEXT,
    "colour" TEXT NOT NULL DEFAULT '',
    "registration" TEXT NOT NULL DEFAULT '',
    "pedigree_json" TEXT NOT NULL DEFAULT '[]',
    "description_en" TEXT NOT NULL DEFAULT '',
    "description_fr" TEXT NOT NULL DEFAULT '',
    "photo" TEXT,
    "published" INTEGER NOT NULL DEFAULT 0,
    "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,
    "photo_alt_en" TEXT NOT NULL DEFAULT '',
    "photo_alt_fr" TEXT NOT NULL DEFAULT '',
    "dog_id" INTEGER,

    CONSTRAINT "parents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "health_records" (
    "id" SERIAL NOT NULL,
    "dog_id" INTEGER,
    "parent_id" INTEGER,
    "record_type" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "value" TEXT NOT NULL DEFAULT '',
    "clinic" TEXT NOT NULL DEFAULT '',
    "record_date" TEXT,
    "next_due" TEXT,
    "document_path" TEXT,
    "issuer" TEXT NOT NULL DEFAULT '',
    "visibility" TEXT NOT NULL DEFAULT 'Private',
    "microchip_visibility" TEXT NOT NULL DEFAULT 'Hidden',
    "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,

    CONSTRAINT "health_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "development_updates" (
    "id" SERIAL NOT NULL,
    "litter_id" INTEGER,
    "dog_id" INTEGER,
    "stage" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "description_en" TEXT NOT NULL DEFAULT '',
    "description_fr" TEXT NOT NULL DEFAULT '',
    "media_json" TEXT NOT NULL DEFAULT '[]',
    "status" TEXT NOT NULL DEFAULT 'Draft',
    "publish_at" TEXT,
    "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,

    CONSTRAINT "development_updates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "faqs" (
    "id" SERIAL NOT NULL,
    "category" TEXT NOT NULL,
    "question_en" TEXT NOT NULL,
    "answer_en" TEXT NOT NULL,
    "question_fr" TEXT NOT NULL DEFAULT '',
    "answer_fr" TEXT NOT NULL DEFAULT '',
    "show_home" INTEGER NOT NULL DEFAULT 0,
    "published" INTEGER NOT NULL DEFAULT 0,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "faqs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "articles" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "title_en" TEXT NOT NULL,
    "title_fr" TEXT NOT NULL DEFAULT '',
    "body_en" TEXT NOT NULL DEFAULT '',
    "body_fr" TEXT NOT NULL DEFAULT '',
    "reviewed_at" TEXT,
    "published" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "articles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "testimonials" (
    "id" SERIAL NOT NULL,
    "display_name" TEXT NOT NULL,
    "quote" TEXT NOT NULL,
    "original_quote" TEXT NOT NULL DEFAULT '',
    "original_language" TEXT NOT NULL DEFAULT 'en',
    "translation" TEXT NOT NULL DEFAULT '',
    "permission_note" TEXT NOT NULL,
    "permission_date" TEXT,
    "dog_id" INTEGER,
    "published" INTEGER NOT NULL DEFAULT 0,
    "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,
    "testimonial_date" TEXT,

    CONSTRAINT "testimonials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media" (
    "id" SERIAL NOT NULL,
    "file_name" TEXT NOT NULL,
    "storage_path" TEXT NOT NULL,
    "alt_en" TEXT NOT NULL DEFAULT '',
    "alt_fr" TEXT NOT NULL DEFAULT '',
    "focal_x" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "focal_y" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "published" INTEGER NOT NULL DEFAULT 0,
    "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,

    CONSTRAINT "media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "health_test_catalogue" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "guidance" TEXT NOT NULL DEFAULT 'Confirm with your veterinarian',
    "active" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "health_test_catalogue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dog_photos" (
    "id" SERIAL NOT NULL,
    "dog_id" INTEGER NOT NULL,
    "storage_path" TEXT NOT NULL,
    "alt_en" TEXT NOT NULL DEFAULT '',
    "alt_fr" TEXT NOT NULL DEFAULT '',
    "caption_en" TEXT NOT NULL DEFAULT '',
    "caption_fr" TEXT NOT NULL DEFAULT '',
    "focal_x" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "focal_y" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "position" INTEGER NOT NULL DEFAULT 0,
    "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,

    CONSTRAINT "dog_photos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "dogs_reference_key" ON "dogs"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "dogs_slug_key" ON "dogs"("slug");

-- CreateIndex
CREATE INDEX "idx_dogs_public" ON "dogs"("published", "archived", "status");

-- CreateIndex
CREATE INDEX "idx_demo_dogs" ON "dogs"("is_demo");

-- CreateIndex
CREATE UNIQUE INDEX "litters_reference_key" ON "litters"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "litters_slug_key" ON "litters"("slug");

-- CreateIndex
CREATE INDEX "idx_demo_litters" ON "litters"("is_demo");

-- CreateIndex
CREATE UNIQUE INDEX "enquiries_reference_key" ON "enquiries"("reference");

-- CreateIndex
CREATE INDEX "idx_enquiries_created" ON "enquiries"("created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "waitlist_reference_key" ON "waitlist"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "appointments_reference_key" ON "appointments"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "appointments_enquiry_id_key" ON "appointments"("enquiry_id");

-- CreateIndex
CREATE UNIQUE INDEX "parents_slug_key" ON "parents"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "parents_dog_id_key" ON "parents"("dog_id");

-- CreateIndex
CREATE INDEX "idx_health_visibility" ON "health_records"("visibility");

-- CreateIndex
CREATE INDEX "idx_updates_public" ON "development_updates"("status", "publish_at");

-- CreateIndex
CREATE INDEX "idx_faq_public" ON "faqs"("published", "position");

-- CreateIndex
CREATE UNIQUE INDEX "articles_slug_key" ON "articles"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "health_test_catalogue_name_key" ON "health_test_catalogue"("name");

-- CreateIndex
CREATE INDEX "idx_dog_photos" ON "dog_photos"("dog_id", "position", "id");

-- AddForeignKey
ALTER TABLE "dogs" ADD CONSTRAINT "dogs_litter_id_fkey" FOREIGN KEY ("litter_id") REFERENCES "litters"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dogs" ADD CONSTRAINT "dogs_sire_id_fkey" FOREIGN KEY ("sire_id") REFERENCES "parents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dogs" ADD CONSTRAINT "dogs_dam_id_fkey" FOREIGN KEY ("dam_id") REFERENCES "parents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "litters" ADD CONSTRAINT "litters_sire_id_fkey" FOREIGN KEY ("sire_id") REFERENCES "parents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "litters" ADD CONSTRAINT "litters_dam_id_fkey" FOREIGN KEY ("dam_id") REFERENCES "parents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_dog_id_fkey" FOREIGN KEY ("dog_id") REFERENCES "dogs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_litter_id_fkey" FOREIGN KEY ("litter_id") REFERENCES "litters"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "waitlist" ADD CONSTRAINT "waitlist_litter_id_fkey" FOREIGN KEY ("litter_id") REFERENCES "litters"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "status_history" ADD CONSTRAINT "status_history_dog_id_fkey" FOREIGN KEY ("dog_id") REFERENCES "dogs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_enquiry_id_fkey" FOREIGN KEY ("enquiry_id") REFERENCES "enquiries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parents" ADD CONSTRAINT "parents_dog_id_fkey" FOREIGN KEY ("dog_id") REFERENCES "dogs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "health_records" ADD CONSTRAINT "health_records_dog_id_fkey" FOREIGN KEY ("dog_id") REFERENCES "dogs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "health_records" ADD CONSTRAINT "health_records_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "parents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "development_updates" ADD CONSTRAINT "development_updates_litter_id_fkey" FOREIGN KEY ("litter_id") REFERENCES "litters"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "development_updates" ADD CONSTRAINT "development_updates_dog_id_fkey" FOREIGN KEY ("dog_id") REFERENCES "dogs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_dog_id_fkey" FOREIGN KEY ("dog_id") REFERENCES "dogs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dog_photos" ADD CONSTRAINT "dog_photos_dog_id_fkey" FOREIGN KEY ("dog_id") REFERENCES "dogs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
