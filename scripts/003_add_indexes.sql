-- Migration: Add indexes for LinkedIn enrichment duplicate prevention
-- Run this against your Supabase database

-- Unique partial index on linkedin_url (allows multiple NULLs)
-- This prevents duplicate LinkedIn URLs while allowing records without URLs
CREATE UNIQUE INDEX IF NOT EXISTS idx_people_linkedin_url_unique
  ON people (lower(linkedin_url))
  WHERE linkedin_url IS NOT NULL AND linkedin_url != '';

-- Index for name+company lookups (used for fallback matching)
CREATE INDEX IF NOT EXISTS idx_people_name_company
  ON people (lower(name), lower(company));

-- Add enrichment tracking columns if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'people' AND column_name = 'enrichment_status'
  ) THEN
    ALTER TABLE people ADD COLUMN enrichment_status TEXT DEFAULT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'people' AND column_name = 'enriched_at'
  ) THEN
    ALTER TABLE people ADD COLUMN enriched_at TIMESTAMPTZ DEFAULT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'people' AND column_name = 'linkedin_scraped_data'
  ) THEN
    ALTER TABLE people ADD COLUMN linkedin_scraped_data JSONB DEFAULT NULL;
  END IF;
END $$;

-- Index for finding non-enriched records
CREATE INDEX IF NOT EXISTS idx_people_enrichment_status
  ON people (enrichment_status)
  WHERE enrichment_status IS NULL OR enrichment_status != 'enriched';
