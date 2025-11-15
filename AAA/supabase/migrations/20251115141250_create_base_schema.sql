-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create or replace the trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('auditor', 'organisation')),
  full_name TEXT,
  avatar_url TEXT
);

-- Create organizations table
CREATE TABLE IF NOT EXISTS organizations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  name TEXT NOT NULL UNIQUE,
  code TEXT UNIQUE,
  description TEXT
);

-- Create audits table
CREATE TABLE IF NOT EXISTS audits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'in-progress', 'completed')) DEFAULT 'draft',
  organization TEXT,
  organization_id UUID REFERENCES organizations(id),
  audit_type TEXT NOT NULL,
  regulation_id TEXT,
  moe_version TEXT,
  moe_file_url TEXT,
  start_date DATE NOT NULL,
  end_date DATE,
  data JSONB
);

-- Create clauses table
CREATE TABLE IF NOT EXISTS clauses (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('IR', 'AMC', 'GM')),
  status TEXT NOT NULL CHECK (status IN ('Compliant', 'Partial', 'Missing', 'Inconclusive')) DEFAULT 'Inconclusive',
  confidence TEXT,
  linked_sections TEXT,
  findings INTEGER DEFAULT 0,
  regulation_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE clauses ENABLE ROW LEVEL SECURITY;

-- Policies for profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Policies for organizations
DROP POLICY IF EXISTS "Anyone can view organizations" ON organizations;
CREATE POLICY "Anyone can view organizations"
  ON organizations FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can create organizations" ON organizations;
CREATE POLICY "Authenticated users can create organizations"
  ON organizations FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Policies for audits
DROP POLICY IF EXISTS "Users can view their own audits" ON audits;
CREATE POLICY "Users can view their own audits"
  ON audits FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own audits" ON audits;
CREATE POLICY "Users can create their own audits"
  ON audits FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own audits" ON audits;
CREATE POLICY "Users can update their own audits"
  ON audits FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own audits" ON audits;
CREATE POLICY "Users can delete their own audits"
  ON audits FOR DELETE
  USING (auth.uid() = user_id);

-- Policies for clauses
DROP POLICY IF EXISTS "Anyone can view clauses" ON clauses;
CREATE POLICY "Anyone can view clauses"
  ON clauses FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert clauses" ON clauses;
CREATE POLICY "Authenticated users can insert clauses"
  ON clauses FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Authenticated users can update clauses" ON clauses;
CREATE POLICY "Authenticated users can update clauses"
  ON clauses FOR UPDATE
  USING (auth.uid() IS NOT NULL);

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS set_updated_at ON profiles;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at ON organizations;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON organizations
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at ON audits;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON audits
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at ON clauses;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON clauses
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_audits_user_id ON audits(user_id);
CREATE INDEX IF NOT EXISTS idx_audits_organization_id ON audits(organization_id);
CREATE INDEX IF NOT EXISTS idx_audits_regulation_id ON audits(regulation_id);
CREATE INDEX IF NOT EXISTS idx_audits_status ON audits(status);
