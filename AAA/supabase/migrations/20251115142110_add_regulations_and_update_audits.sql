-- Create regulations table
CREATE TABLE IF NOT EXISTS regulations (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  text TEXT NOT NULL,
  section TEXT,
  version TEXT NOT NULL,
  source TEXT,
  parsed JSONB,
  analysis JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE regulations ENABLE ROW LEVEL SECURITY;

-- Create policies for regulations
DROP POLICY IF EXISTS "Anyone can view regulations" ON regulations;
CREATE POLICY "Anyone can view regulations"
  ON regulations FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert regulations" ON regulations;
CREATE POLICY "Authenticated users can insert regulations"
  ON regulations FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Authenticated users can update regulations" ON regulations;
CREATE POLICY "Authenticated users can update regulations"
  ON regulations FOR UPDATE
  USING (auth.uid() IS NOT NULL);

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS set_updated_at ON regulations;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON regulations
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

-- Create index on version for faster queries
CREATE INDEX IF NOT EXISTS idx_regulations_version ON regulations(version);
CREATE INDEX IF NOT EXISTS idx_regulations_section ON regulations(section);
