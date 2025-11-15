-- Update RLS policy to allow viewing all audits
-- This allows users to see audits created by other users

DROP POLICY IF EXISTS "Users can view their own audits" ON audits;
DROP POLICY IF EXISTS "Users can view all audits" ON audits;

CREATE POLICY "Users can view all audits"
  ON audits FOR SELECT
  USING (true);
