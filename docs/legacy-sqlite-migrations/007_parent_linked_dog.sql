ALTER TABLE parents ADD COLUMN dog_id INTEGER REFERENCES dogs(id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_parent_dog_unique ON parents(dog_id) WHERE dog_id IS NOT NULL;
