-- Drop profiles table as it's not needed
-- Audits connect directly to auth.users

DROP TABLE IF EXISTS profiles CASCADE;
