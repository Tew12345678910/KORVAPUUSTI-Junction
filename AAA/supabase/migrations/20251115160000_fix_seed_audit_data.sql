-- Delete old seed data with wrong schema
DELETE FROM audits WHERE id IN (
  'AUD-2024-001', 'AUD-2024-002', 'AUD-2024-003', 'AUD-2024-004'
);

-- Insert seed data with CORRECT column names matching the actual schema
-- This will automatically assign to the currently logged-in user when run through Supabase
INSERT INTO audits (
  id, 
  user_id, 
  title, 
  organization, 
  audit_type, 
  status, 
  start_date,
  end_date,
  data
) VALUES
(
  gen_random_uuid(),
  auth.uid(), -- Uses the currently authenticated user
  'Annual Part-145 Compliance Audit',
  'Nordic Aviation Services Oy',
  'Part-145 (2024)',
  'in-progress',
  '2024-11-01',
  NULL,
  jsonb_build_object(
    'total_clauses', 200,
    'compliant_clauses', 156,
    'partial_clauses', 28,
    'missing_clauses', 12,
    'inconclusive_clauses', 4,
    'coverage_percentage', 78.00,
    'ai_confidence_level', 82.00
  )
),
(
  gen_random_uuid(),
  auth.uid(),
  'Q4 Maintenance Organization Audit',
  'Helsinki Aircraft Maintenance',
  'Part-145 (2024)',
  'completed',
  '2024-10-15',
  '2024-10-20',
  jsonb_build_object(
    'total_clauses', 195,
    'compliant_clauses', 180,
    'partial_clauses', 10,
    'missing_clauses', 3,
    'inconclusive_clauses', 2,
    'coverage_percentage', 92.31,
    'ai_confidence_level', 88.50
  )
),
(
  gen_random_uuid(),
  auth.uid(),
  'Initial Certification Audit',
  'Tampere Aerospace Ltd',
  'Part-145 (2023)',
  'draft',
  '2024-11-15',
  NULL,
  jsonb_build_object(
    'total_clauses', 180,
    'compliant_clauses', 0,
    'partial_clauses', 0,
    'missing_clauses', 0,
    'inconclusive_clauses', 180,
    'coverage_percentage', 0,
    'ai_confidence_level', 0
  )
);
