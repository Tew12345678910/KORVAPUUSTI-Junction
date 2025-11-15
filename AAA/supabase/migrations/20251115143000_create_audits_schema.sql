-- Create comprehensive audits schema
-- Drop existing tables if they exist
DROP TABLE IF EXISTS audit_clause_findings CASCADE;
DROP TABLE IF EXISTS audit_clauses CASCADE;
DROP TABLE IF EXISTS audits CASCADE;

-- Ensure profiles table exists (create if needed)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT CHECK (role IN ('auditor', 'admin', 'viewer')) DEFAULT 'auditor',
  metadata JSONB
);

-- Enable Row Level Security for profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;
CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Create trigger for profiles updated_at
DROP TRIGGER IF EXISTS set_updated_at ON profiles;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

-- Create audits table with enhanced fields
CREATE TABLE audits (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  
  -- Basic audit information
  title TEXT NOT NULL,
  organization_name TEXT NOT NULL,
  
  -- Regulation and version info
  regulation_id TEXT,
  regulation_name TEXT NOT NULL,
  moe_version TEXT NOT NULL,
  
  -- Status and dates
  status TEXT NOT NULL CHECK (status IN ('draft', 'in_progress', 'completed', 'archived')) DEFAULT 'in_progress',
  start_date DATE,
  end_date DATE,
  
  -- Metrics
  total_clauses INTEGER DEFAULT 0,
  compliant_clauses INTEGER DEFAULT 0,
  partial_clauses INTEGER DEFAULT 0,
  missing_clauses INTEGER DEFAULT 0,
  inconclusive_clauses INTEGER DEFAULT 0,
  coverage_percentage DECIMAL(5,2),
  ai_confidence_level DECIMAL(5,2),
  
  -- Additional data
  notes TEXT,
  metadata JSONB
);

-- Create audit_clauses table for linking audits to specific clause evaluations
CREATE TABLE audit_clauses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  
  audit_id TEXT REFERENCES audits(id) ON DELETE CASCADE NOT NULL,
  clause_id TEXT NOT NULL,
  clause_reference TEXT NOT NULL,
  
  -- Evaluation
  status TEXT NOT NULL CHECK (status IN ('Compliant', 'Partial', 'Missing', 'Inconclusive')) DEFAULT 'Inconclusive',
  confidence_level DECIMAL(5,2),
  
  -- Findings
  findings_count INTEGER DEFAULT 0,
  severity TEXT CHECK (severity IN ('High', 'Medium', 'Low', 'Info')),
  
  -- Linked information
  linked_moe_sections TEXT[],
  regulation_text TEXT,
  
  -- Analysis
  ai_analysis TEXT,
  auditor_notes TEXT,
  
  metadata JSONB
);

-- Create audit_clause_findings table for specific findings
CREATE TABLE audit_clause_findings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  
  audit_clause_id UUID REFERENCES audit_clauses(id) ON DELETE CASCADE NOT NULL,
  
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('High', 'Medium', 'Low', 'Info')),
  
  -- Location in document
  page_number INTEGER,
  section_reference TEXT,
  
  -- Resolution
  status TEXT NOT NULL CHECK (status IN ('open', 'acknowledged', 'resolved', 'deferred')) DEFAULT 'open',
  resolution_notes TEXT,
  resolved_at TIMESTAMP WITH TIME ZONE,
  resolved_by UUID REFERENCES auth.users ON DELETE SET NULL,
  
  metadata JSONB
);

-- Enable Row Level Security
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_clauses ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_clause_findings ENABLE ROW LEVEL SECURITY;

-- Create policies for audits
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

-- Create policies for audit_clauses
DROP POLICY IF EXISTS "Users can view audit clauses for their audits" ON audit_clauses;
CREATE POLICY "Users can view audit clauses for their audits"
  ON audit_clauses FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM audits
      WHERE audits.id = audit_clauses.audit_id
      AND audits.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert audit clauses for their audits" ON audit_clauses;
CREATE POLICY "Users can insert audit clauses for their audits"
  ON audit_clauses FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM audits
      WHERE audits.id = audit_clauses.audit_id
      AND audits.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can update audit clauses for their audits" ON audit_clauses;
CREATE POLICY "Users can update audit clauses for their audits"
  ON audit_clauses FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM audits
      WHERE audits.id = audit_clauses.audit_id
      AND audits.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can delete audit clauses for their audits" ON audit_clauses;
CREATE POLICY "Users can delete audit clauses for their audits"
  ON audit_clauses FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM audits
      WHERE audits.id = audit_clauses.audit_id
      AND audits.user_id = auth.uid()
    )
  );

-- Create policies for audit_clause_findings
DROP POLICY IF EXISTS "Users can view findings for their audits" ON audit_clause_findings;
CREATE POLICY "Users can view findings for their audits"
  ON audit_clause_findings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM audit_clauses ac
      JOIN audits a ON a.id = ac.audit_id
      WHERE ac.id = audit_clause_findings.audit_clause_id
      AND a.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert findings for their audits" ON audit_clause_findings;
CREATE POLICY "Users can insert findings for their audits"
  ON audit_clause_findings FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM audit_clauses ac
      JOIN audits a ON a.id = ac.audit_id
      WHERE ac.id = audit_clause_findings.audit_clause_id
      AND a.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can update findings for their audits" ON audit_clause_findings;
CREATE POLICY "Users can update findings for their audits"
  ON audit_clause_findings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM audit_clauses ac
      JOIN audits a ON a.id = ac.audit_id
      WHERE ac.id = audit_clause_findings.audit_clause_id
      AND a.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can delete findings for their audits" ON audit_clause_findings;
CREATE POLICY "Users can delete findings for their audits"
  ON audit_clause_findings FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM audit_clauses ac
      JOIN audits a ON a.id = ac.audit_id
      WHERE ac.id = audit_clause_findings.audit_clause_id
      AND a.user_id = auth.uid()
    )
  );

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS set_updated_at ON audits;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON audits
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at ON audit_clauses;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON audit_clauses
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at ON audit_clause_findings;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON audit_clause_findings
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

-- Create indexes for better performance
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_audits_user_id ON audits(user_id);
CREATE INDEX idx_audits_status ON audits(status);
CREATE INDEX idx_audits_organization_name ON audits(organization_name);
CREATE INDEX idx_audit_clauses_audit_id ON audit_clauses(audit_id);
CREATE INDEX idx_audit_clauses_status ON audit_clauses(status);
CREATE INDEX idx_audit_clause_findings_audit_clause_id ON audit_clause_findings(audit_clause_id);
CREATE INDEX idx_audit_clause_findings_severity ON audit_clause_findings(severity);

-- Create function to update audit metrics
CREATE OR REPLACE FUNCTION update_audit_metrics(audit_id_param TEXT)
RETURNS void AS $$
BEGIN
  UPDATE audits
  SET 
    total_clauses = (
      SELECT COUNT(*) FROM audit_clauses WHERE audit_id = audit_id_param
    ),
    compliant_clauses = (
      SELECT COUNT(*) FROM audit_clauses WHERE audit_id = audit_id_param AND status = 'Compliant'
    ),
    partial_clauses = (
      SELECT COUNT(*) FROM audit_clauses WHERE audit_id = audit_id_param AND status = 'Partial'
    ),
    missing_clauses = (
      SELECT COUNT(*) FROM audit_clauses WHERE audit_id = audit_id_param AND status = 'Missing'
    ),
    inconclusive_clauses = (
      SELECT COUNT(*) FROM audit_clauses WHERE audit_id = audit_id_param AND status = 'Inconclusive'
    ),
    coverage_percentage = (
      SELECT CASE 
        WHEN COUNT(*) = 0 THEN 0 
        ELSE ROUND((COUNT(*) FILTER (WHERE status IN ('Compliant', 'Partial'))::DECIMAL / COUNT(*)) * 100, 2)
      END
      FROM audit_clauses WHERE audit_id = audit_id_param
    )
  WHERE id = audit_id_param;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update audit metrics when audit_clauses change
CREATE OR REPLACE FUNCTION trigger_update_audit_metrics()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM update_audit_metrics(OLD.audit_id);
  ELSE
    PERFORM update_audit_metrics(NEW.audit_id);
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_metrics_on_clause_change ON audit_clauses;
CREATE TRIGGER update_metrics_on_clause_change
  AFTER INSERT OR UPDATE OR DELETE ON audit_clauses
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_audit_metrics();
