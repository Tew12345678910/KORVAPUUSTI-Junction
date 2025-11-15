-- Mark the migration as applied in the migration history
-- This migration was already successfully applied but not tracked

INSERT INTO supabase_migrations.schema_migrations (version, name, statements)
VALUES (
  '20251115160000',
  '20251115160000_fix_seed_audit_data.sql',
  ARRAY['-- Seed data was successfully inserted']
)
ON CONFLICT (version) DO NOTHING;
