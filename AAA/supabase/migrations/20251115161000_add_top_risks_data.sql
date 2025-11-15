-- Add top risks data for AUD-2024-001
-- These represent the highest severity findings from the audit

INSERT INTO audit_clauses (
  audit_id,
  clause_id,
  clause_reference,
  status,
  severity,
  confidence_level,
  findings_count,
  regulation_text
) VALUES
(
  'AUD-2024-001',
  '145.A.30(e)',
  '145.A.30(e)',
  'Missing',
  'High',
  85.00,
  3,
  'Certifying staff - Recent experience'
),
(
  'AUD-2024-001',
  '145.A.47(a)',
  '145.A.47(a)',
  'Partial',
  'High',
  82.00,
  2,
  'Production planning'
),
(
  'AUD-2024-001',
  '145.A.65(b)(2)',
  '145.A.65(b)(2)',
  'Partial',
  'Medium',
  88.00,
  1,
  'Safety and quality policy'
);
