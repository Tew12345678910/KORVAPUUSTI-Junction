-- Update RLS policies to allow all authenticated users to upload and view files

-- Drop existing storage policies
DROP POLICY IF EXISTS "Users can upload audit files" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their audit files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their audit files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their audit files" ON storage.objects;

-- New storage policies: Allow all authenticated users to upload to any audit folder
CREATE POLICY "All users can upload audit files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'audit');

-- Allow all authenticated users to view all audit files
CREATE POLICY "All users can view audit files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'audit');

-- Allow all authenticated users to update audit files
CREATE POLICY "All users can update audit files"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'audit');

-- Allow all authenticated users to delete audit files
CREATE POLICY "All users can delete audit files"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'audit');

-- Update audit_file table policies
DROP POLICY IF EXISTS "Users can view files for their own audits" ON audit_file;
DROP POLICY IF EXISTS "Users can upload files to their own audits" ON audit_file;
DROP POLICY IF EXISTS "Users can delete files from their own audits" ON audit_file;

-- Allow all authenticated users to view all files
CREATE POLICY "All users can view all audit files"
  ON audit_file FOR SELECT
  TO authenticated
  USING (true);

-- Allow all authenticated users to upload files to any audit
CREATE POLICY "All users can upload files to any audit"
  ON audit_file FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Allow all authenticated users to delete files
CREATE POLICY "All users can delete any audit files"
  ON audit_file FOR DELETE
  TO authenticated
  USING (true);
