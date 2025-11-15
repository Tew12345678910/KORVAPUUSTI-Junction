# Backend API Integration - Complete Documentation

## 🎯 Overview

The backend API integrates **PDF parsing**, **AI-powered compliance analysis**, and **position-based highlighting** into a unified REST API for aviation regulation compliance checking.

## 🏗️ Architecture

```
PDF Upload → Parse PDF (parallel) → Semantic Search → AI Analysis (parallel) → Results with Highlights
              ↓                      ↓                  ↓
         Sections + Bboxes    Find Relevant Sections   Detect Issues
```

### Key Components

1. **`pdf_parser.py`** - Extracts structured sections + character positions
2. **`assessment.py`** - Coordinates AI analysis with parallel processing
3. **`gemini_client.py`** - Semantic search + contradiction detection
4. **`compare.py`** - Core comparison logic (reused from CLI tool)

## 📋 API Endpoints

### 1. Upload MOE
```http
POST /api/moe/upload
Content-Type: multipart/form-data

Parameters:
  - file: PDF file (MOE document)
  - orgName: Organization name
  - versionLabel: Version (optional, default "v1.0")

Response:
{
  "moeId": "moe_001",
  "orgName": "Example Org",
  "versionLabel": "v1.0",
  "uploadedAt": "2025-11-15T10:30:00Z",
  "sectionCount": 45,
  "sections": [
    {
      "id": "1.8",
      "title": "FACILITY DESCRIPTION",
      "content": "Full section text...",
      "page": 5,
      "char_start": 1234,
      "char_end": 2456
    }
  ],
  "pages_info": [
    {
      "page_number": 1,
      "text": "Full page text...",
      "spans": [
        {
          "text": "word",
          "start": 0,
          "end": 4,
          "bbox": [100, 750, 130, 770]
        }
      ]
    }
  ]
}
```

### 2. Run Audit
```http
POST /api/audits
Content-Type: application/json

Body:
{
  "moeId": "moe_001",
  "regulationId": "EASA_Part145",
  "selectedRequirementIds": ["145.A.25(d)", "145.A.15", "145.A.25(b)"]
}

Response:
{
  "auditId": "audit_001",
  "status": "COMPLETED",
  "findings": [
    {
      "requirement_id": "145.A.25(d)",
      "issue_type": "gap",
      "severity": "medium",
      "page_number": 12,
      "section_id": "1.4.3",
      "section_title": "Technical Manager",
      "char_start": 5600,
      "char_end": 6200,
      "excerpt": "Technical Manager is responsible for...",
      "ai_explanation": "Storage facility environmental conditions not explicitly addressed...",
      "confidence": 0.85,
      "has_issue": true,
      "is_compliant": false,
      "semantic_score": 0.72
    }
  ],
  "sectionCount": 45,
  "pages_info": [...]
}
```

## 🔄 Processing Flow

### Phase 1: PDF Upload & Parsing
```python
# When PDF is uploaded:
sections, pages_info = parse_pdf_sections(file_path)

# Extracts:
# - sections: [{id, title, content, page, char_start, char_end}, ...]
# - pages_info: [{page_number, text, spans: [{text, start, end, bbox}]}, ...]
```

### Phase 2: Requirement Assessment (Parallel)
```python
# For each requirement:
1. Load regulation text from database
2. Semantic search to find top 5 relevant MOE sections (Gemini API)
3. Analyze each section in parallel (ThreadPoolExecutor):
   - detect_contradiction_with_gemini(regulation, section_content)
   - Map to page positions
4. Determine overall compliance:
   - If ANY section is compliant → requirement is MET
   - Otherwise → use highest confidence issue
5. Sort findings by page number
```

### Phase 3: Result Assembly
```python
# Return findings with:
- Compliance status (is_compliant: true/false)
- Page location (page_number)
- Character positions (char_start, char_end)
- AI explanation and confidence score
```

## 🚀 How to Run

### Install Dependencies
```bash
cd backend_api
pip install -r requirements.txt
```

### Set Environment Variable
```bash
# Windows PowerShell
$env:GOOGLE_API_KEY = "your-gemini-api-key"

# Linux/Mac
export GOOGLE_API_KEY="your-gemini-api-key"
```

### Run the Server
```bash
python run.py
```

Server runs on `http://localhost:5000`

### Test the Integration
```bash
# 1. Place test PDF
mkdir uploads
copy ..\sample_data\books\moe_real.pdf uploads\moe_001.pdf

# 2. Run integration test
python test_integration.py
```

## 📊 Example Test Output

```
================================================================================
STEP 1: Parsing PDF (extracting text + position data)
================================================================================
✅ Parsed 110 sections from 45 pages

First 3 sections:
  1. [1.0] APPROVAL VALIDITY (page 1)
  2. [1.2] SAFETY AND QUALITY POLICY (page 3)
  3. [1.3] MANAGEMENT PERSONNEL (page 4)

================================================================================
STEP 2: Running AI Compliance Analysis (parallel processing)
================================================================================
Analyzing 3 requirements:
  - 145.A.25(d)
  - 145.A.25(b)
  - 145.A.15

✅ Analysis complete! Found 3 results

================================================================================
STEP 3: Results (ordered by page number)
================================================================================

1. Requirement: 145.A.25(b)
   Section: [1.8.1] Workshop Facilities
   Page: 8
   Issue Type: NONE
   Severity: info
   Compliant: ✅ YES
   Confidence: 95.00%
   Explanation: Main office facilities provide workspace for maintenance personnel...
   Highlighting: 8 bounding boxes on page 8

2. Requirement: 145.A.15
   Section: [1.4.4] Quality Manager
   Page: 13
   Issue Type: NONE
   Severity: info
   Compliant: ✅ YES
   Confidence: 100.00%
   Explanation: Quality Manager responsible for compliance monitoring...
   Highlighting: 12 bounding boxes on page 13

3. Requirement: 145.A.25(d)
   Section: [1.4.3] Technical Manager
   Page: 12
   Issue Type: GAP
   Severity: medium
   Compliant: ❌ NO
   Confidence: 85.00%
   Explanation: Storage facility environmental conditions not explicitly addressed...
   Highlighting: 10 bounding boxes on page 12

================================================================================
SUMMARY
================================================================================
Total Requirements Checked: 3
Compliant: 2
Non-Compliant: 1
Compliance Rate: 66.7%
```

## 🎨 Frontend Integration

### Highlighting Text on PDF Viewer

You can use the `char_start` and `char_end` positions to highlight text ranges:

```javascript
// Use character positions to highlight text in PDF viewer
findings.forEach(finding => {
  const pageNumber = finding.page_number;
  const charStart = finding.char_start;
  const charEnd = finding.char_end;
  
  if (finding.is_compliant === false) {
    // Highlight non-compliant sections in red
    highlightTextRange(pageNumber, charStart, charEnd, 'red');
  } else {
    // Highlight compliant sections in green
    highlightTextRange(pageNumber, charStart, charEnd, 'green');
  }
});
```

## ⚡ Performance Optimizations

1. **Parallel PDF Parsing**: Sections extracted while pages are being processed
2. **Parallel AI Analysis**: Multiple sections analyzed concurrently (ThreadPoolExecutor)
3. **Smart Section Selection**: Semantic search narrows down to top 5 relevant sections
4. **Early Stopping**: Stops when compliance found (no need to check all sections)
5. **Rate Limiting**: Built-in 0.5s delay between Gemini API calls to avoid quota issues

## 🔧 Configuration

### Adjust Parallelism
```python
# In assessment.py, line ~140:
with ThreadPoolExecutor(max_workers=3) as executor:  # Change max_workers
```

### Adjust Top-K Sections
```python
# In assessment.py, line ~109:
top_sections = semantic_search_with_gemini(
    regulation_text,
    candidate_sections,
    top_k=5,  # Change to check more/fewer sections
    live=True
)
```

### Adjust AI Temperature
```python
# In gemini_client.py, line ~300:
"temperature": 0.05,  # Lower = more consistent, Higher = more creative
```

## 📁 File Structure

```
backend_api/
├── app/
│   ├── __init__.py           # Flask app factory
│   ├── routes.py             # API endpoints
│   ├── storage.py            # File upload handling
│   └── services/
│       ├── pdf_parser.py     # PDF → sections + positions
│       └── assessment.py     # AI compliance analysis
├── uploads/                  # Uploaded PDFs
├── run.py                    # Server entry point
├── requirements.txt          # Dependencies
├── test_integration.py       # Integration test
└── README.md                 # This file
```

## 🔗 Integration with Existing CLI Tool

The API **reuses** the existing analysis bot components:
- `regcheck/gemini_client.py` - AI analysis (semantic search, contradiction detection)
- `regcheck/compare.py` - Comparison logic
- `sample_data/realregs.json` - Regulation database

This ensures **consistency** between CLI batch processing and API interactive use.

## 🐛 Troubleshooting

### PDF Parsing Fails
```bash
pip install --upgrade PyMuPDF
```

### Gemini API Errors
- Check API key is set: `echo $env:GOOGLE_API_KEY`
- Check quota limits (reduce max_workers or top_k)
- Check rate limiting (increase _min_time_between_calls in gemini_client.py)

### Import Errors
```python
# In assessment.py, ensure path is correct:
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', '..'))
```

## 📈 Next Steps

1. ✅ PDF parsing with position data
2. ✅ Parallel AI analysis
3. ✅ Page-ordered results with highlighting
4. 🔲 Batch processing endpoint (analyze all requirements at once)
5. 🔲 WebSocket support for real-time progress updates
6. 🔲 Caching mechanism for repeated analyses
7. 🔲 Database integration for storing audit results

## 📞 Support

For questions or issues, check:
- Test script: `python test_integration.py`
- Logs: Check console output for detailed error messages
- API docs: See endpoint definitions above
