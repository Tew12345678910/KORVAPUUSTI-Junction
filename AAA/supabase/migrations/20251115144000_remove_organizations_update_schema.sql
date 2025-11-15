-- Remove organizations table and update schema
-- This migration removes the organizations table and ensures profiles table exists

-- Drop organizations table
DROP TABLE IF EXISTS organizations CASCADE;

-- The profiles table and audits table updates are now handled in the main audit schema migration
-- This migration just cleans up the old organizations table

-- Update any existing audits to remove organization_id reference (already done via CASCADE)
-- The organization_name field remains as a text field for storing organization names
