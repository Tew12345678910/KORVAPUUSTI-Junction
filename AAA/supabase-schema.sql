-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('auditor', 'organisation')),
  full_name TEXT,
  avatar_url TEXT
);

-- Create audits table
CREATE TABLE audits (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'in-progress', 'completed')) DEFAULT 'draft',
  organization TEXT NOT NULL,
  audit_type TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  data JSONB
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Create policies for audits
CREATE POLICY "Users can view their own audits"
  ON audits FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own audits"
  ON audits FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own audits"
  ON audits FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own audits"
  ON audits FOR DELETE
  USING (auth.uid() = user_id);

-- Create function to handle updated_at
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON audits
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

-- Create clauses table
CREATE TABLE clauses (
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

-- Enable Row Level Security for clauses
ALTER TABLE clauses ENABLE ROW LEVEL SECURITY;

-- Create policy for clauses (allow all users to read)
CREATE POLICY "Anyone can view clauses"
  ON clauses FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert clauses"
  ON clauses FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update clauses"
  ON clauses FOR UPDATE
  USING (auth.uid() IS NOT NULL);

-- Create trigger for updated_at on clauses
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON clauses
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();
