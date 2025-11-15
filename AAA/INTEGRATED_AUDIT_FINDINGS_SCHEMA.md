# Integrated Audit & PDF Findings API Schema

## Overview
This schema combines audit clause evaluations with PDF document findings, enabling clickable highlights linked to compliance issues and regulations.

## Database Schema Integration

### Combined audit_clauses Table
The `audit_clauses` table now stores both:
1. **Audit Clause Evaluations** - compliance status, confidence, MOE sections
2. **PDF Findings** - document locations, highlights, and detailed findings

```sql
CREATE TABLE audit_clauses (
  -- Core audit clause fields
  id UUID PRIMARY KEY,
  audit_id TEXT REFERENCES audits(id),
  clause_id TEXT NOT NULL,
  clause_reference TEXT NOT NULL,
  status TEXT CHECK (status IN ('Compliant', 'Partial', 'Missing', 'Inconclusive')),
  
  -- Findings metadata
  findings_count INTEGER DEFAULT 0,
  severity TEXT CHECK (severity IN ('High', 'Medium', 'Low', 'Info')),
  
  -- PDF Finding fields
  issue_type TEXT CHECK (issue_type IN ('gap', 'contradiction', 'none')),
  page_number INTEGER,
  section_id TEXT,
  section_title TEXT,
  char_start INTEGER,
  char_end INTEGER,
  excerpt TEXT,
  
  -- AI Analysis
  ai_explanation TEXT,
  confidence DECIMAL(5,2),
  has_issue BOOLEAN DEFAULT false,
  is_compliant BOOLEAN DEFAULT false,
  semantic_score DECIMAL(5,2),
  
  -- JSON data
  highlight_data JSONB,  -- For PDF highlighting
  regulation_references JSONB  -- Array of regulation refs
);
```

## API Response Schema

### PDF Audit Response (from Backend API)

```typescript
interface PDFAuditResponse {
  auditId: string;
  documentUrl: string;
  findings: Finding[];
}

interface Finding {
  // Requirement reference
  requirement_id: string; // Maps to clause_id
  
  // Issue classification
  issue_type: "gap" | "contradiction" | "none";
  severity: "high" | "medium" | "low" | "info";
  
  // Document location
  page_number: number;
  section_id: string;
  section_title: string;
  char_start: number;
  char_end: number;
  excerpt: string;
  
  // AI Analysis
  ai_explanation: string;
  confidence: number; // 0-1
  has_issue: boolean;
  is_compliant: boolean;
  semantic_score: number; // 0-1
}
```

### Frontend Display Schema

For the audit page that displays PDF with highlights:

```typescript
interface AuditClauseWithHighlights {
  // From audit_clauses table
  id: string;
  audit_id: string;
  clause_id: string;
  clause_reference: string;
  status: "Compliant" | "Partial" | "Missing" | "Inconclusive";
  
  // Findings
  issue_type: "gap" | "contradiction" | "none" | null;
  severity: "High" | "Medium" | "Low" | "Info" | null;
  page_number: number | null;
  section_id: string | null;
  section_title: string | null;
  excerpt: string | null;
  ai_explanation: string | null;
  
  // Confidence scores
  confidence: number | null; // 0-1
  confidence_level: number | null; // Legacy field
  semantic_score: number | null; // 0-1
  
  // Status flags
  has_issue: boolean;
  is_compliant: boolean;
  
  // Highlight data for PDF
  highlight_data: HighlightData | null;
  
  // Regulation references
  regulation_references: RegulationReference[] | null;
}

interface HighlightData {
  highlightId: string;
  searchText: string;
  occurrenceIndex?: number; // Default: 0 (first occurrence)
}

interface RegulationReference {
  regulationId: string;
  title: string;
  clause: string;
  description: string;
  link?: string;
}
```

## Data Flow

### 1. Backend API → Database

When PDF audit completes:

```typescript
// API returns findings array
const findings: Finding[] = apiResponse.findings;

// Transform and insert into audit_clauses
const auditClauses = findings.map(finding => ({
  audit_id: auditId,
  clause_id: finding.requirement_id,
  clause_reference: finding.requirement_id,
  
  // Map issue data
  issue_type: finding.issue_type,
  severity: finding.severity.charAt(0).toUpperCase() + finding.severity.slice(1),
  page_number: finding.page_number,
  section_id: finding.section_id,
  section_title: finding.section_title,
  char_start: finding.char_start,
  char_end: finding.char_end,
  excerpt: finding.excerpt,
  
  // Map AI analysis
  ai_explanation: finding.ai_explanation,
  confidence: finding.confidence,
  has_issue: finding.has_issue,
  is_compliant: finding.is_compliant,
  semantic_score: finding.semantic_score,
  
  // Set status based on compliance
  status: finding.is_compliant ? 'Compliant' : 
          finding.issue_type === 'gap' ? 'Missing' :
          finding.issue_type === 'contradiction' ? 'Partial' : 'Inconclusive',
  
  // Generate highlight data
  highlight_data: {
    highlightId: `h-${finding.requirement_id}-${finding.page_number}`,
    searchText: finding.excerpt.substring(0, 100), // First 100 chars for matching
    occurrenceIndex: 0
  },
  
  // Add regulation references (fetch from regulations table)
  regulation_references: await getRegulationRefs(finding.requirement_id)
}));

await supabase.from('audit_clauses').insert(auditClauses);
```

### 2. Database → Frontend

Fetch findings with highlights for display:

```typescript
const { data: findings } = await supabase
  .from('audit_clauses')
  .select(`
    id,
    clause_id,
    clause_reference,
    status,
    severity,
    issue_type,
    page_number,
    section_id,
    section_title,
    excerpt,
    ai_explanation,
    confidence,
    has_issue,
    is_compliant,
    semantic_score,
    highlight_data,
    regulation_references
  `)
  .eq('audit_id', auditId)
  .eq('has_issue', true)
  .order('page_number');
```

### 3. Connecting Regulations

```typescript
// regulation_references JSONB structure
{
  "regulation_references": [
    {
      "regulationId": "145.A.30(e)",
      "title": "EASA Part-145",
      "clause": "145.A.30(e)",
      "description": "Certifying staff shall have recent relevant experience...",
      "link": "/regulations/145.A.30(e)"
    }
  ]
}
```

Query to populate regulation references:

```typescript
// Fetch regulation details
const { data: regulation } = await supabase
  .from('regulations')
  .select('id, title, text, section')
  .eq('id', clause_id)
  .single();

// Store in audit_clause
const regulationRef = {
  regulationId: regulation.id,
  title: regulation.title,
  clause: regulation.section || regulation.id,
  description: regulation.text.substring(0, 200),
  link: `/regulations/${regulation.id}`
};
```

## Views

### audit_findings_with_highlights

Pre-joined view for easy querying:

```sql
CREATE VIEW audit_findings_with_highlights AS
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
  a.regulation_name
FROM audit_clauses ac
JOIN audits a ON ac.audit_id = a.id
WHERE ac.has_issue = true OR ac.findings_count > 0;
```

Usage:

```typescript
const { data } = await supabase
  .from('audit_findings_with_highlights')
  .select('*')
  .eq('audit_id', auditId);
```

## Example Complete Flow

```typescript
// 1. Backend API processes PDF
const pdfAuditResult = await fetch('/api/process-audit-pdf', {
  method: 'POST',
  body: JSON.stringify({ auditId, pdfUrl })
});

const { findings } = await pdfAuditResult.json();

// 2. Store findings in database
const auditClauses = await Promise.all(
  findings.map(async (finding) => {
    // Get regulation reference
    const { data: regulation } = await supabase
      .from('regulations')
      .select('*')
      .eq('id', finding.requirement_id)
      .single();
    
    return {
      audit_id: auditId,
      clause_id: finding.requirement_id,
      clause_reference: finding.requirement_id,
      issue_type: finding.issue_type,
      severity: finding.severity,
      page_number: finding.page_number,
      section_id: finding.section_id,
      section_title: finding.section_title,
      char_start: finding.char_start,
      char_end: finding.char_end,
      excerpt: finding.excerpt,
      ai_explanation: finding.ai_explanation,
      confidence: finding.confidence,
      has_issue: finding.has_issue,
      is_compliant: finding.is_compliant,
      semantic_score: finding.semantic_score,
      status: finding.is_compliant ? 'Compliant' : 'Partial',
      highlight_data: {
        highlightId: `h-${finding.requirement_id}`,
        searchText: finding.excerpt.substring(0, 100),
        occurrenceIndex: 0
      },
      regulation_references: regulation ? [{
        regulationId: regulation.id,
        title: regulation.title,
        clause: regulation.section || regulation.id,
        description: regulation.text.substring(0, 200),
        link: `/regulations/${regulation.id}`
      }] : []
    };
  })
);

await supabase.from('audit_clauses').insert(auditClauses);

// 3. Frontend retrieves and displays
const { data: findingsWithHighlights } = await supabase
  .from('audit_findings_with_highlights')
  .select('*')
  .eq('audit_id', auditId);

// 4. Render PDF with highlights
findingsWithHighlights.forEach(finding => {
  if (finding.highlight_data) {
    highlightPDF(
      finding.page_number,
      finding.highlight_data.searchText,
      finding.highlight_data.occurrenceIndex
    );
  }
});
```

## Migration Instructions

1. Apply the migration:
   ```bash
   supabase db push
   ```

2. Verify the schema:
   ```sql
   \d+ audit_clauses
   ```

3. Test the view:
   ```sql
   SELECT * FROM audit_findings_with_highlights LIMIT 5;
   ```

## Notes

- `confidence` field (0-1) is the AI confidence score from the PDF analysis
- `confidence_level` is the legacy field (0-100) from manual evaluations
- Both fields can coexist for backward compatibility
- `has_issue` flag allows quick filtering of problematic clauses
- `highlight_data` JSONB enables flexible highlight configurations
- `regulation_references` JSONB stores multiple regulation links per finding
