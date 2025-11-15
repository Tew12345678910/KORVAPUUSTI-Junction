# Audit Review Demo

## Overview
This demo showcases the interactive audit review interface that combines PDF viewing with automated error detection and highlighting.

## Features

### 🎯 Split-Panel Interface
- **Left Panel**: Error list with detailed findings
- **Right Panel**: PDF viewer with highlighted sections

### 📋 Error Panel Features
- **Severity Levels**: Critical (red), Warning (yellow), Info (blue)
- **Regulation References**: Direct links to relevant EASA Part-145 regulations
- **Interactive Scrolling**: Click errors to highlight them
- **View in Document**: Jump to highlighted sections in PDF

### 📄 PDF Viewer Features
- **Smart Highlighting**: Automatically highlights text based on search terms
- **Click to Navigate**: Click highlights to see related error
- **Page Navigation**: Scroll through entire document
- **Responsive Layout**: Adjusts to window size

## How to Use

### Access the Demo
Navigate to: `http://localhost:3000/audit-review-demo`

### Interactions

1. **View Errors**
   - Scroll through the error list on the left
   - Each error shows severity, description, and related regulations

2. **Navigate to PDF**
   - Click "View in Document" button on any error
   - The corresponding highlights will be emphasized in the PDF

3. **Click Highlights**
   - Click any yellow highlight in the PDF
   - The related error will be highlighted in the left panel
   - The panel will auto-scroll to show the error

4. **Explore Regulations**
   - Click the external link icon on regulation cards
   - Opens official EASA regulation documentation

## Mock Data Structure

### Error Data
Each error contains:
```typescript
{
  errorId: string;           // Unique identifier
  title: string;             // Error title
  description: string;       // Detailed description
  severity: "critical" | "warning" | "info";
  regulations: [             // Related regulations
    {
      regulationId: string;
      title: string;
      clause: string;
      description: string;
      link?: string;
    }
  ];
  highlightIds: string[];    // IDs of highlights in PDF
}
```

### Highlight Data
Each highlight contains:
```typescript
{
  highlightId: string;       // Unique identifier
  pageNumber: number;        // PDF page number (1-indexed)
  searchText: string;        // Text to search and highlight
  occurrenceIndex?: number;  // Which occurrence to highlight
  errorId: string;           // Related error ID
}
```

## Example Errors in Demo

1. **Missing Personnel Qualifications Documentation** (Critical)
   - Pages: 12
   - Highlights: "personnel qualifications", "certifying staff"
   - Regulations: 145.A.30, 145.A.35

2. **Incomplete Quality Management System** (Warning)
   - Pages: 18
   - Highlights: "quality management"
   - Regulations: 145.A.200

3. **Missing Safety Reporting Procedures** (Critical)
   - Pages: 23
   - Highlights: "safety reporting", "occurrence"
   - Regulations: 145.A.202, 145.A.60

4. **Maintenance Data Management Procedures** (Warning)
   - Pages: 15
   - Highlights: "maintenance data"
   - Regulations: 145.A.45

5. **Training Records Format Recommendation** (Info)
   - Pages: 14
   - Highlights: "training records"
   - Regulations: 145.A.35

## Technical Details

### Components Used

**PDFViewerWithHighlights**
- Uses `react-pdf` library for PDF rendering
- Searches text layer for highlight terms
- Creates overlay divs for visual highlights
- Handles click events on highlights

**AuditErrorPanel**
- Displays errors in scrollable list
- Auto-scrolls to highlighted errors
- Shows regulation references with links
- Provides "View in Document" action

### Styling

**Highlight Style** (`styles.css`)
```css
.pdf-highlight {
  background-color: rgba(254, 240, 138, 0.4);  /* Yellow with opacity */
  border: 2px solid rgb(250, 204, 21);          /* Solid yellow border */
  cursor: pointer;
  transition: all 0.2s ease-in-out;
}

.pdf-highlight:hover {
  background-color: rgba(253, 224, 71, 0.6);    /* Darker on hover */
}
```

## Integration with Real System

To use this with a real audit system:

1. **Replace Mock Data**
   - Connect to actual audit results from backend
   - Load real PDF from file upload or storage

2. **API Integration**
   ```typescript
   // Fetch audit results
   const { data } = await supabase
     .from('audit_results')
     .select('*')
     .eq('audit_id', auditId);
   
   // Load PDF from storage
   const { data: pdfUrl } = await supabase.storage
     .from('moe-documents')
     .getPublicUrl(filePath);
   ```

3. **Dynamic Routing**
   - Place components in `app/audits/[id]/review/page.tsx`
   - Use audit ID from URL params
   - Load data based on audit ID

4. **Real-time Updates**
   - Subscribe to audit result changes
   - Update highlights as analysis progresses
   - Show progress indicator during analysis

## PDF Requirements

The PDF must:
- Have a text layer (not scanned images)
- Be accessible via public URL or local path
- Support text selection (for highlight detection)

## Browser Compatibility

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile: ⚠️ Limited (PDF.js may have reduced performance)

## Known Limitations

1. **Text Search**: Relies on exact text matching (case-insensitive)
2. **Multiple Pages**: Highlights on different pages require scrolling
3. **Performance**: Large PDFs (>100 pages) may be slow to load
4. **Mobile**: Not optimized for mobile viewing

## Future Enhancements

- [ ] Add zoom controls for PDF
- [ ] Support for annotations/comments
- [ ] Export error report as PDF
- [ ] Filter errors by severity
- [ ] Search within errors
- [ ] Keyboard shortcuts for navigation
- [ ] Print-friendly view

---

**Note**: This is a demonstration using mock data. The actual implementation would connect to your audit analysis backend and real MOE documents.
