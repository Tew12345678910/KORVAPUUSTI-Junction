-- Delete old seed data with wrong schema
DELETE FROM audits WHERE id IN (
  'AUD-2024-001', 'AUD-2024-002', 'AUD-2024-003', 'AUD-2024-004'
);

-- Insert seed data with CORRECT column names matching the actual schema
-- Use the first available user from auth.users, or skip if no users exist
DO $$
DECLARE
  first_user_id UUID;
BEGIN
  -- Get the first user ID from auth.users
  SELECT id INTO first_user_id FROM auth.users LIMIT 1;
  
  -- Only insert if a user exists
  IF first_user_id IS NOT NULL THEN
    INSERT INTO audits (
      id, 
      user_id, 
      title, 
      organization_name, 
      regulation_names,
      moe_version,
      status, 
      start_date,
      end_date,
      total_clauses,
      compliant_clauses,
      partial_clauses,
      missing_clauses,
      inconclusive_clauses,
      coverage_percentage,
      ai_confidence_level
    ) VALUES
    (
      'AUD-2024-001',
      first_user_id,
      'Annual Part-145 Compliance Audit',
      'Nordic Aviation Services Oy',
      ARRAY['EASA Part-145'],
      'MOE-v2.3-2024',
      'in_progress',
      '2024-11-01',
      NULL,
      200,
      156,
      28,
      12,
      4,
      78.00,
      82.00
    ),
    (
      'AUD-2024-002',
      first_user_id,
      'Q4 Maintenance Organization Audit',
      'Helsinki Aircraft Maintenance',
      ARRAY['EASA Part-145'],
      'MOE-v1.5-2024',
      'completed',
      '2024-10-15',
      '2024-10-20',
      195,
      180,
      10,
      3,
      2,
      92.31,
      88.50
    ),
    (
      'AUD-2024-003',
      first_user_id,
      'Initial Certification Audit',
      'Tampere Aerospace Ltd',
      ARRAY['EASA Part-145'],
      'MOE-v1.0-2024',
      'draft',
      '2024-11-15',
      NULL,
      180,
      0,
      0,
      0,
      180,
      0,
      0
    );
    
    RAISE NOTICE 'Seed data inserted successfully for user %', first_user_id;
  ELSE
    RAISE NOTICE 'No users found in auth.users - skipping seed data insertion';
  END IF;
END $$;
