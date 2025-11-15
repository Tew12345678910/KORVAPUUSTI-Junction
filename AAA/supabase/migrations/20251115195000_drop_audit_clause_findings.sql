-- Drop audit_clause_findings table as findings are now stored directly in audit_clauses
-- The new schema stores all finding information in the audit_clauses table itself
DROP TABLE IF EXISTS audit_clause_findings CASCADE;
