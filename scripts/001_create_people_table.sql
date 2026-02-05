-- Create the people table for Pathfinder
-- Run this in Supabase SQL Editor

CREATE TABLE IF NOT EXISTS people (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  company TEXT,
  role TEXT,
  linkedin_url TEXT,
  location TEXT,
  connection_type TEXT,
  confidence_level TEXT DEFAULT 'Medium',
  confidence_explanation TEXT,
  why_this_person_matters TEXT,
  career_trajectory JSONB DEFAULT '{}',
  relevance_to_path JSONB DEFAULT '{}',
  recent_news JSONB DEFAULT '[]',
  conversation_hooks JSONB DEFAULT '[]',
  potential_tensions JSONB DEFAULT '[]',
  what_i_can_offer JSONB DEFAULT '[]',
  targeted_questions JSONB DEFAULT '{}',
  sources JSONB DEFAULT '[]',
  unverified_items JSONB DEFAULT '[]',
  outreach_email JSONB DEFAULT '{}',
  status TEXT DEFAULT 'Not Started',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),

  -- Enrichment fields
  enrichment_status TEXT,
  enriched_at TIMESTAMPTZ,
  linkedin_scraped_data JSONB
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_people_name ON people (name);
CREATE INDEX IF NOT EXISTS idx_people_company ON people (company);
CREATE INDEX IF NOT EXISTS idx_people_created_at ON people (created_at DESC);

-- Unique partial index on linkedin_url (allows multiple NULLs)
CREATE UNIQUE INDEX IF NOT EXISTS idx_people_linkedin_url_unique
  ON people (lower(linkedin_url))
  WHERE linkedin_url IS NOT NULL AND linkedin_url != '';

-- Index for name+company lookups
CREATE INDEX IF NOT EXISTS idx_people_name_company
  ON people (lower(name), lower(company));

-- Enable Row Level Security (optional, for production)
-- ALTER TABLE people ENABLE ROW LEVEL SECURITY;
