# Audit Review Page - Implementation Guide

## Overview
This guide explains how to integrate and use the audit review page with PDF highlighting and error display functionality.

## Files Created

### 1. `/AAA/AUDIT_API_SCHEMA.md`
Complete API schema documentation for the backend to implement.

### 2. `/AAA/components/PDFViewerWithHighlights.tsx`
PDF viewer component with clickable highlight overlays.

**Features:**
- Displays PDF documents using react-pdf
- Searches for text on specific pages
- Handles single and multiple text occurrences
- Supports position-based highlighting
- Clickable highlights that trigger callbacks

**Props:**
```typescript
{
  documentUrl: string;              // URL to PDF file
  highlights: HighlightData[];      // Array of highlight definitions
  onHighlightClick: (errorId, highlightId) => void;
}
```

### 3. `/AAA/components/AuditErrorPanel.tsx`
Right-side panel displaying audit errors and regulations.

**Features:**
- Card-based error display
- Severity indicators (critical, warning, info)
- Regulation references with external links
- Scroll-to-highlight functionality
- Auto-scroll when error is highlighted

**Props:**
```typescript
{
  errors: ErrorData[];              // Array of errors
  onViewInDocument: (highlightIds) => void;
  highlightedErrorId?: string;      // Currently highlighted error
}
```

### 4. `/AAA/app/audit-review/page.tsx`
Main audit review page with split-screen layout.

**Features:**
- PDF viewer on left (60% width)
- Error panel on right (500px fixed width)
- Navigation back to audit list
- Download report button (placeholder)
- Bidirectional navigation between highlights and errors

### 5. `/AAA/app/audit-review/styles.css`
External CSS for highlight styling (avoids inline style warnings).

## Text Highlighting Algorithm

The component implements a smart text matching algorithm:

### Step 1: Text Search
```typescript
// Search for text on the specified page
const matches = textElements.filter(element => 
  element.textContent.toLowerCase().includes(searchText.toLowerCase())
);
```

### Step 2: Handle Occurrences

**Single Occurrence:**
```typescript
if (matches.length === 1) {
  // Highlight the only match
  highlightMatch(matches[0]);
}
```

**Multiple Occurrences:**
```typescript
if (matches.length > 1) {
  const index = occurrenceIndex ?? 0; // Default to first occurrence
  // Use the specified occurrence index
  highlightMatch(matches[index]);
}
```

## Backend Integration

### API Endpoint
Create an endpoint to fetch audit data:

```typescript
// /api/audits/[id]/route.ts
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const auditData = await fetchAuditData(params.id);
  
  return Response.json({
    auditId: auditData.id,
    documentUrl: auditData.pdfUrl,
    highlights: auditData.highlights,
    errors: auditData.errors,
  });
}
```

### Highlight Data Structure
```typescript
{
  highlightId: "h1",
  pageNumber: 2,                    // PDF page (1-indexed)
  searchText: "safety standards",   // Text to find
  occurrenceIndex: 1,               // If text appears multiple times (0-indexed, defaults to 0)
  errorId: "e1"                     // Links to error
}
```
    x: 120,
    y: 350,
    width: 200,
    height: 20
  },
  errorId: "e1"                     // Links to error
}
```

## How to Use

### 1. Replace Mock Data
Update `/AAA/app/audit-review/page.tsx`:

```typescript
// Replace this:
const mockData: AuditData = { ... };

// With this:
const response = await fetch(`/api/audits/${auditId}`);
const data = await response.json();
setAuditData(data);
```

### 2. Add PDF Document
Ensure your API returns a valid PDF URL:
- Public URL (https://...)
- Base64 encoded PDF
- Blob URL

### 3. Navigation
Link to the audit review page:

```typescript
<Link href={`/audit-review?id=${auditId}`}>
  <Button>Review Audit</Button>
</Link>
```

## Text Extraction Guidelines for Backend

### When to Use Each Field

**searchText only:**
- Text appears only once on the page
- Text is unique enough that occurrence index not needed
- Example: Unique section headers, specific error messages

**searchText + occurrenceIndex:**
- Text appears multiple times on the page
- You need to specify which occurrence (0 = first, 1 = second, etc.)
- Example: Common words like "compliance", repeated section names
- Defaults to 0 (first occurrence) if not specified

### Recommended Workflow

```typescript
// Backend PDF analysis
async function analyzeAudit(pdfFile) {
  const pages = await extractPDFPages(pdfFile);
  const highlights = [];
  
  for (const error of detectedErrors) {
    const { page, text } = error.location;
    
    // Count occurrences
    const occurrences = countTextOnPage(pages[page], text);
    
    const highlight = {
      highlightId: generateId(),
      pageNumber: page,
      searchText: text,
      errorId: error.id,
    };
    
    // Add occurrence index if needed
    if (occurrences > 1) {
      highlight.occurrenceIndex = findWhichOccurrence(pages[page], text, error);
    }
    // If occurrences === 1 or 0, occurrenceIndex defaults to 0
    
    highlights.push(highlight);
  }
  
  return highlights;
}
```

## Styling Customization

### Highlight Colors
Edit `/AAA/app/audit-review/styles.css`:

```css
.pdf-highlight {
  background-color: rgba(254, 240, 138, 0.4); /* Yellow */
  border: 2px solid rgb(250, 204, 21);
}

.pdf-highlight:hover {
  background-color: rgba(253, 224, 71, 0.6); /* Darker yellow */
}
```

### Error Severity Colors
Edit `/AAA/components/AuditErrorPanel.tsx`:

```typescript
const severityConfig = {
  critical: {
    color: 'bg-red-500',      // Badge background
    bgColor: 'bg-red-50',     // Card background when highlighted
    borderColor: 'border-red-200',
  },
  // ... customize other severities
};
```

## Troubleshooting

### Highlights Not Appearing
1. Check PDF has text layer (not scanned image)
2. Verify `searchText` matches exactly (case-insensitive)
3. Check `pageNumber` is correct (1-indexed)
4. Add `position` as fallback

### Clicks Not Working
1. Ensure `errorId` in highlight matches an error
2. Check `onHighlightClick` callback is defined
3. Verify CSS doesn't block pointer events

### PDF Not Loading
1. Check CORS settings on PDF server
2. Verify PDF URL is accessible
3. Check browser console for worker errors
4. Ensure `pdfjs-dist` is installed correctly

## Future Enhancements

### Multi-Page Highlights
Support highlights spanning multiple pages:

```typescript
interface MultiPageHighlight {
  highlightId: string;
  pages: Array<{
    pageNumber: number;
    searchText: string;
    position: Position;
  }>;
  errorId: string;
}
```

### Annotation Tools
Add user annotations:
- Comments on highlights
- Additional notes
- Export annotations

### Search Functionality
Add search within PDF:
- Full-text search
- Navigate between results
- Highlight search terms

### Performance Optimization
For large PDFs:
- Lazy load pages
- Virtual scrolling
- Thumbnail navigation
