# Audit Review Page - Quick Reference

## 📋 What Was Created

### Components
1. **PDFViewerWithHighlights** - Left side PDF viewer with clickable highlights
2. **AuditErrorPanel** - Right side error cards with regulations
3. **Audit Review Page** - Main page at `/audit-review?id={auditId}`

### Documentation
1. **AUDIT_API_SCHEMA.md** - Complete backend API specification
2. **IMPLEMENTATION_GUIDE.md** - Detailed integration guide

## 🚀 Quick Start

### 1. Navigate to the Page
```typescript
// From anywhere in your app
<Link href="/audit-review?id=your-audit-id">
  Review Audit
</Link>
```

### 2. Backend API Response Format
```json
{
  "auditId": "audit-123",
  "documentUrl": "https://your-domain.com/document.pdf",
  "highlights": [
    {
      "highlightId": "h1",
      "pageNumber": 2,
      "searchText": "compliance requirements",
      "errorId": "e1"
    }
  ],
  "errors": [
    {
      "errorId": "e1",
      "title": "Missing Documentation",
      "description": "Required certification missing",
      "severity": "critical",
      "regulations": [
        {
          "regulationId": "reg-101",
          "title": "ISO 9001:2015",
          "clause": "7.5.3.2",
          "description": "Control of documented information",
          "link": "https://example.com/regulation"
        }
      ],
      "highlightIds": ["h1"]
    }
  ]
}
```

## 🎯 Key Features

### Text Highlighting Logic
- **Single match**: Highlights automatically (first occurrence)
- **Multiple matches**: Use `occurrenceIndex` (0 = first, 1 = second, etc.)
- **Default behavior**: If `occurrenceIndex` not provided, defaults to 0 (first match)

### User Interactions
1. **Click highlight in PDF** → Scrolls to error card on right
2. **Click "View in Document"** → Scrolls to highlight in PDF
3. **Click regulation link** → Opens regulation in new tab

## 📝 Backend Checklist

### Required Fields
- ✅ `auditId`: Unique audit identifier
- ✅ `documentUrl`: URL to PDF file
- ✅ `highlights[]`: Array of highlight objects
- ✅ `errors[]`: Array of error objects

### For Each Highlight
- ✅ `highlightId`: Unique ID
- ✅ `pageNumber`: PDF page (1-indexed)
- ✅ `searchText`: Text to find
- ✅ `errorId`: Links to error
- ⚠️ `occurrenceIndex`: If text appears multiple times (optional, defaults to 0)

### For Each Error
- ✅ `errorId`: Unique ID
- ✅ `title`: Short error title
- ✅ `description`: Detailed explanation
- ✅ `severity`: "critical" | "warning" | "info"
- ✅ `regulations[]`: Related regulations
- ✅ `highlightIds[]`: Array of highlight IDs

## 🔧 Configuration

### Update API Endpoint
Edit `/AAA/app/audit-review/page.tsx` line ~65:

```typescript
// Replace mock data with:
const response = await fetch(`/api/audits/${auditId}`);
const data = await response.json();
setAuditData(data);
```

### Customize Highlight Colors
Edit `/AAA/app/audit-review/styles.css`:

```css
.pdf-highlight {
  background-color: rgba(254, 240, 138, 0.4); /* Change this */
  border: 2px solid rgb(250, 204, 21);         /* And this */
}
```

### Customize Error Severity
Edit `/AAA/components/AuditErrorPanel.tsx` line ~26:

```typescript
const severityConfig = {
  critical: {
    color: 'bg-red-500',    // Icon color
    bgColor: 'bg-red-50',   // Card background
    // ... customize
  }
}
```

## 🎨 Layout

```
┌─────────────────────────────────────────────────────┐
│ ← Back to Audits    Audit Review    Download Report│
├──────────────────────────┬──────────────────────────┤
│                          │                          │
│  PDF VIEWER              │  ERROR PANEL             │
│  (60% width)             │  (500px fixed)           │
│                          │                          │
│  ┌────────────────────┐  │  ┌────────────────────┐  │
│  │ Page 1             │  │  │ [CRITICAL]         │  │
│  │                    │  │  │ Missing Docs       │  │
│  │ Highlighted text ← │──┼─→│ • ISO 9001:2015   │  │
│  │                    │  │  │ View in Document   │  │
│  └────────────────────┘  │  └────────────────────┘  │
│  ┌────────────────────┐  │  ┌────────────────────┐  │
│  │ Page 2             │  │  │ [WARNING]          │  │
│  └────────────────────┘  │  │ Outdated Reference │  │
│                          │  └────────────────────┘  │
└──────────────────────────┴──────────────────────────┘
```

## 🐛 Common Issues

### Issue: Highlights not showing
**Solution:** 
- Ensure PDF has text layer (not scanned)
- Check `searchText` matches exactly
- Verify `pageNumber` is correct (starts at 1)

### Issue: Wrong highlight selected
**Solution:**
- Add `occurrenceIndex` for multiple matches (0-indexed)
- Ensure occurrence index matches the actual order in the PDF

### Issue: PDF not loading
**Solution:**
- Check PDF URL is accessible
- Verify CORS settings
- Confirm react-pdf is installed: `pnpm list react-pdf`

## 📦 Dependencies

Already installed:
- `react-pdf` - PDF rendering
- `pdfjs-dist` - PDF.js library
- `lucide-react` - Icons
- Existing UI components (Button, Card, Badge, etc.)

## 🔗 Files to Modify

1. **Replace API call** → `/AAA/app/audit-review/page.tsx`
2. **Backend endpoint** → Create `/AAA/app/api/audits/[id]/route.ts`
3. **Add to navigation** → Update sidebar/dashboard links

## 📚 Documentation Files

- `AUDIT_API_SCHEMA.md` - API specification for backend
- `IMPLEMENTATION_GUIDE.md` - Detailed technical guide
- `QUICK_REFERENCE.md` - This file

## ✨ Next Steps

1. Implement backend API endpoint
2. Replace mock data with real API call
3. Add actual PDF URL
4. Test with real audit data
5. Add navigation links from audit dashboard
6. Implement download report functionality
