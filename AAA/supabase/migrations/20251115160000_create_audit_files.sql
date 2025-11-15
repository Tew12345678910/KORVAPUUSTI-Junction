-- Create audit_files table to store file references
CREATE TABLE IF NOT EXISTS audit_files (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  audit_id UUID REFERENCES audits(id) ON DELETE CASCADE NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  file_type TEXT NOT NULL,
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Enable Row Level Security
ALTER TABLE audit_files ENABLE ROW LEVEL SECURITY;

-- Create policies for audit_files
CREATE POLICY "Users can view files for their own audits"
  ON audit_files FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM audits
      WHERE audits.id = audit_files.audit_id
      AND audits.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can upload files to their own audits"
  ON audit_files FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM audits
      WHERE audits.id = audit_files.audit_id
      AND audits.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete files from their own audits"
  ON audit_files FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM audits
      WHERE audits.id = audit_files.audit_id
      AND audits.user_id = auth.uid()
    )
  );

-- Create index for faster queries
CREATE INDEX idx_audit_files_audit_id ON audit_files(audit_id);
