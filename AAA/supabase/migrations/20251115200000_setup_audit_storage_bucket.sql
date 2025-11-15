-- Create storage bucket for audit files if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('audit', 'audit', false)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can upload audit files" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their audit files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their audit files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their audit files" ON storage.objects;

-- Policy: Users can upload files to their own audit folders
CREATE POLICY "Users can upload audit files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'audit' AND
  (storage.foldername(name))[1] IN (
    SELECT id FROM audits WHERE user_id = auth.uid()
  )
);

-- Policy: Users can view files from their own audits
CREATE POLICY "Users can view their audit files"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'audit' AND
  (storage.foldername(name))[1] IN (
    SELECT id FROM audits WHERE user_id = auth.uid()
  )
);

-- Policy: Users can update files in their own audit folders
CREATE POLICY "Users can update their audit files"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'audit' AND
  (storage.foldername(name))[1] IN (
    SELECT id FROM audits WHERE user_id = auth.uid()
  )
);

-- Policy: Users can delete files from their own audit folders
CREATE POLICY "Users can delete their audit files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'audit' AND
  (storage.foldername(name))[1] IN (
    SELECT id FROM audits WHERE user_id = auth.uid()
  )
);
