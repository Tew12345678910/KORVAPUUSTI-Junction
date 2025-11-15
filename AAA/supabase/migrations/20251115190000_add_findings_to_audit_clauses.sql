-- Migration: Add findings and highlight data to audit_clauses
-- This integrates the PDF audit API findings with the existing audit_clauses schema

-- Add new columns to audit_clauses for storing PDF findings
ALTER TABLE audit_clauses
ADD COLUMN IF NOT EXISTS issue_type TEXT CHECK (issue_type IN ('gap', 'contradiction', 'none')),
ADD COLUMN IF NOT EXISTS page_number INTEGER,
ADD COLUMN IF NOT EXISTS section_id TEXT,
ADD COLUMN IF NOT EXISTS section_title TEXT,
ADD COLUMN IF NOT EXISTS char_start INTEGER,
ADD COLUMN IF NOT EXISTS char_end INTEGER,
ADD COLUMN IF NOT EXISTS excerpt TEXT,
ADD COLUMN IF NOT EXISTS ai_explanation TEXT,
ADD COLUMN IF NOT EXISTS confidence DECIMAL(5,2),
ADD COLUMN IF NOT EXISTS has_issue BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS is_compliant BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS semantic_score DECIMAL(5,2),
ADD COLUMN IF NOT EXISTS highlight_data JSONB,
ADD COLUMN IF NOT EXISTS regulation_references JSONB;

-- Create index for faster querying
CREATE INDEX IF NOT EXISTS idx_audit_clauses_audit_id ON audit_clauses(audit_id);
CREATE INDEX IF NOT EXISTS idx_audit_clauses_issue_type ON audit_clauses(issue_type) WHERE issue_type IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_audit_clauses_severity ON audit_clauses(severity) WHERE severity IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_audit_clauses_page_number ON audit_clauses(page_number) WHERE page_number IS NOT NULL;

-- Add comment explaining the schema
COMMENT ON COLUMN audit_clauses.issue_type IS 'Type of issue found: gap, contradiction, or none';
COMMENT ON COLUMN audit_clauses.page_number IS 'PDF page number where the finding is located';
COMMENT ON COLUMN audit_clauses.section_id IS 'Section identifier in the document (e.g., 1.4.3)';
COMMENT ON COLUMN audit_clauses.section_title IS 'Title of the section where finding was located';
COMMENT ON COLUMN audit_clauses.char_start IS 'Character start position in the PDF';
COMMENT ON COLUMN audit_clauses.char_end IS 'Character end position in the PDF';
COMMENT ON COLUMN audit_clauses.excerpt IS 'Text excerpt from the PDF where the issue was found';
COMMENT ON COLUMN audit_clauses.ai_explanation IS 'Detailed AI analysis of the finding';
COMMENT ON COLUMN audit_clauses.confidence IS 'AI confidence score for the finding (0-1)';
COMMENT ON COLUMN audit_clauses.has_issue IS 'Boolean flag indicating if an issue was found';
COMMENT ON COLUMN audit_clauses.is_compliant IS 'Boolean flag indicating compliance status';
COMMENT ON COLUMN audit_clauses.semantic_score IS 'Semantic similarity score (0-1)';
COMMENT ON COLUMN audit_clauses.highlight_data IS 'JSON data for PDF highlighting: {highlightId, searchText, occurrenceIndex}';
COMMENT ON COLUMN audit_clauses.regulation_references IS 'JSON array of regulation references: [{regulationId, title, clause, description, link}]';

-- Create a view for easy querying of findings with highlights
CREATE OR REPLACE VIEW audit_findings_with_highlights AS
SELECT 
  ac.id,
  ac.audit_id,
  ac.clause_id,
  ac.clause_reference,
  ac.status,
  ac.severity,
  ac.issue_type,
  ac.page_number,
  ac.section_id,
  ac.section_title,
  ac.excerpt,
  ac.ai_explanation,
  ac.confidence,
  ac.has_issue,
  ac.is_compliant,
  ac.semantic_score,
  ac.highlight_data,
  ac.regulation_references,
  ac.findings_count,
  a.title as audit_title,
  a.organization_name,
  a.regulation_names
FROM audit_clauses ac
JOIN audits a ON ac.audit_id = a.id
WHERE ac.has_issue = true OR ac.findings_count > 0;

-- Grant access to the view
GRANT SELECT ON audit_findings_with_highlights TO authenticated;

COMMENT ON VIEW audit_findings_with_highlights IS 'View combining audit clause findings with highlight data for PDF display';
