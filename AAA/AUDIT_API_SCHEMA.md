# Audit API Schema Documentation

## Overview
This document defines the API schema for the audit page that displays PDF documents with clickable highlights linked to error messages and regulations.

## Backend Response Schema

### Audit Data Response

```typescript
interface AuditResponse {
  auditId: string;
  documentUrl: string; // URL to the PDF document
  highlights: HighlightData[];
  errors: ErrorData[];
}

interface HighlightData {
  highlightId: string;
  pageNumber: number; // PDF page number (1-indexed)
  searchText: string; // Text to search for on the page
  occurrenceIndex?: number; // Optional: If text appears multiple times, which occurrence (0-indexed). Defaults to 0 (first occurrence)
  errorId: string; // Links to the error this highlight is associated with
}

interface ErrorData {
  errorId: string;
  title: string;
  description: string;
  severity: 'critical' | 'warning' | 'info';
  regulations: RegulationReference[];
  highlightIds: string[]; // Array of highlight IDs that link to this error
}

interface RegulationReference {
  regulationId: string;
  title: string;
  clause: string;
  description: string;
  link?: string; // Optional link to full regulation text
}
```

## Highlight Matching Algorithm

### Single Occurrence
When `searchText` appears only once on the specified page:
1. Search for the exact text on the page
2. Highlight the matched text
3. No need to check position coordinates

### Multiple Occurrences
When `searchText` appears multiple times on the specified page:

1. Search for all instances of the text
2. Use `occurrenceIndex` to select the correct instance (0 = first, 1 = second, etc.)
3. If `occurrenceIndex` is not provided, default to 0 (first occurrence)
4. Highlight the selected occurrence

### Fallback Strategy
If exact matching fails:
1. Try case-insensitive search
2. Try partial text matching (if text is >50 characters, match first 80%)
3. If still no match, log warning and skip highlight

## Example API Response

```json
{
  "auditId": "audit-123",
  "documentUrl": "https://example.com/documents/contract.pdf",
  "highlights": [
    {
      "highlightId": "h1",
      "pageNumber": 2,
      "searchText": "compliance requirements",
      "errorId": "e1"
    },
    {
      "highlightId": "h2",
      "pageNumber": 5,
      "searchText": "safety standards",
      "occurrenceIndex": 1,
      "errorId": "e2"
    }
  ],
  "errors": [
    {
      "errorId": "e1",
      "title": "Missing Compliance Documentation",
      "description": "The document references compliance requirements but does not include the required certification documents.",
      "severity": "critical",
      "regulations": [
        {
          "regulationId": "reg-101",
          "title": "ISO 9001:2015",
          "clause": "7.5.3.2",
          "description": "Control of documented information",
          "link": "https://example.com/regulations/iso-9001"
        }
      ],
      "highlightIds": ["h1"]
    },
    {
      "errorId": "e2",
      "title": "Outdated Safety Standards Reference",
      "description": "The document references safety standards that have been superseded by newer versions.",
      "severity": "warning",
      "regulations": [
        {
          "regulationId": "reg-202",
          "title": "OSHA 1910.119",
          "clause": "Process Safety Management",
          "description": "Requires current safety standard references"
        }
      ],
      "highlightIds": ["h2"]
    }
  ]
}
```

## Frontend Implementation Guidelines

### Highlight Rendering Priority
1. Perform text search using `searchText` on the specified `pageNumber`
2. If multiple matches found, use `occurrenceIndex` to select the correct one (defaults to 0)
3. If no matches found, apply fallback strategy (case-insensitive, partial matching)

### Click Behavior
When a user clicks a highlight:
1. Get the associated `errorId` from the highlight
2. Scroll the error panel to the matching error card
3. Highlight/flash the error card for visual feedback
4. Expand the error card if it was collapsed

### Error Card Display
Each error card should show:
- Error title and description
- Severity indicator (color-coded)
- List of associated regulations with links
- "View in Document" button to scroll to highlights
