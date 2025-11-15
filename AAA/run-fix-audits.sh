#!/bin/bash

# Load environment variables
source .env.local

# Extract project ref from URL
PROJECT_REF=$(echo $NEXT_PUBLIC_SUPABASE_URL | sed 's/https:\/\/\(.*\)\.supabase\.co/\1/')

echo "🔄 Cleaning up old audit data..."
echo "📦 Inserting fresh seed data..."
echo ""
echo "Project: $PROJECT_REF"
echo ""

# Create a temp SQL file that doesn't use auth.uid() (won't work via API)
# Instead, we'll use the current user ID from the logs
cat > /tmp/fix_audits.sql << 'EOF'
-- Delete all existing audits
DELETE FROM audits;

-- Insert fresh seed data
-- You'll need to run this while authenticated in Supabase dashboard
-- or we'll insert with a specific user_id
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
  'd36b73a8-5689-45c7-b9d6-89092235fed6'::uuid,
  'Annual Part-145 Compliance Audit',
  'Nordic Aviation Services Oy',
  'Part-145 (2024)',
  'in-progress',
  '2024-11-01',
  '{"total_clauses": 200, "compliant": 156, "partial": 28, "missing": 12}'::jsonb
),
(
  'd36b73a8-5689-45c7-b9d6-89092235fed6'::uuid,
  'Q4 Maintenance Organization Audit',
  'Helsinki Aircraft Maintenance',
  'Part-145 (2024)',
  'completed',
  '2024-10-15',
  '{"total_clauses": 195, "compliant": 180, "partial": 10, "missing": 5}'::jsonb
),
(
  'd36b73a8-5689-45c7-b9d6-89092235fed6'::uuid,
  'Initial Certification Audit',
  'Tampere Aerospace Ltd',
  'Part-145 (2023)',
  'draft',
  '2024-11-15',
  '{"total_clauses": 180, "compliant": 0, "partial": 0, "missing": 0}'::jsonb
);
EOF

echo "✅ SQL file created at /tmp/fix_audits.sql"
echo ""
echo "To execute this, you have 2 options:"
echo ""
echo "Option 1: Via Supabase Dashboard (RECOMMENDED)"
echo "  1. Go to: https://supabase.com/dashboard/project/$PROJECT_REF/sql/new"
echo "  2. Copy the contents of: /tmp/fix_audits.sql"
echo "  3. Paste and run"
echo ""
echo "Option 2: Via psql (if you have the database password)"
echo "  psql 'postgresql://postgres.[password]@db.$PROJECT_REF.supabase.co:5432/postgres' -f /tmp/fix_audits.sql"
echo ""

cat /tmp/fix_audits.sql
