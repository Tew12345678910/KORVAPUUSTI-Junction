-- Fix audit data issues
-- Run this in Supabase SQL Editor while logged in as your user

-- Step 1: Delete all existing audits (they have wrong schema anyway)
DELETE FROM audits;

-- Step 2: Insert fresh seed data with CORRECT schema
-- auth.uid() will automatically use YOUR logged-in user ID
INSERT INTO audits (
  user_id, 
  title, 
  organization, 
  audit_type, 
  status, 
  start_date,
  data
) VALUES
(
  auth.uid(),
  'Annual Part-145 Compliance Audit',
  'Nordic Aviation Services Oy',
  'Part-145 (2024)',
  'in-progress',
  '2024-11-01',
  '{"total_clauses": 200, "compliant": 156, "partial": 28, "missing": 12}'::jsonb
),
(
  auth.uid(),
  'Q4 Maintenance Organization Audit',
  'Helsinki Aircraft Maintenance',
  'Part-145 (2024)',
  'completed',
  '2024-10-15',
  '{"total_clauses": 195, "compliant": 180, "partial": 10, "missing": 5}'::jsonb
),
(
  auth.uid(),
  'Initial Certification Audit',
  'Tampere Aerospace Ltd',
  'Part-145 (2023)',
  'draft',
  '2024-11-15',
  '{"total_clauses": 180, "compliant": 0, "partial": 0, "missing": 0}'::jsonb
);

-- Verify the data was inserted correctly
SELECT id, title, organization, status, user_id FROM audits;

