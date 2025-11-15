# Supabase AI JSON Data Integration Guide

## Overview
This guide explains how to insert AI-generated JSON data from your regulation analysis into the Supabase database.

## Setup

### 1. Install Dependencies
```bash
cd backend_api
pip install -r requirements.txt
```

The following packages have been added:
- `supabase==2.5.3` - Supabase Python client
- `python-dotenv==1.0.1` - Environment variable management

### 2. Environment Variables
Your `.env.local` file already contains:
```
NEXT_PUBLIC_SUPABASE_URL=https://wcpxqrqkcyhhogusuwzr.supabase.co/
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

These are automatically loaded by the Flask app.

## API Endpoints

### 1. Insert Clauses into Supabase
**POST** `/api/supabase/insert-clauses`

Insert regulation clauses (AI-generated JSON) into the `clauses` table.

**Request Body:**
```json
{
  "clauses": [
    {
      "id": "145.A.7(a)(10)",
      "title": "Regulation 145.A.7(a)(10)",
      "text": "regulation text content",
      "type": "IR",
      "status": "Compliant",
      "confidence": 0.95,
      "linked_sections": "145.A.85(a)",
      "findings": 0,
      "regulation_text": "full regulation text"
    }
  ]
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Successfully inserted 3 clauses",
  "inserted_count": 3
}
```

**Field Descriptions:**
- `id`: Unique regulation identifier
- `title`: Descriptive title
- `text`: Short summary or excerpt
- `type`: "IR", "AMC", or "GM"
- `status`: "Compliant", "Partial", "Missing", "Inconclusive"
- `confidence`: Float between 0-1 (AI confidence score)
- `linked_sections`: References to related sections
- `findings`: Number of findings/issues
- `regulation_text`: Full regulation text

### 2. Retrieve Clauses
**GET** `/api/supabase/get-clauses`

Retrieve all clauses or filter by type/status.

**Query Parameters:**
- `type`: Filter by type (IR, AMC, GM)
- `status`: Filter by status (Compliant, Partial, Missing, Inconclusive)

**Example Requests:**
```bash
# Get all clauses
curl http://localhost:3000/api/supabase/get-clauses

# Get compliant clauses only
curl http://localhost:3000/api/supabase/get-clauses?status=Compliant

# Get IR type regulations
curl http://localhost:3000/api/supabase/get-clauses?type=IR

# Combine filters
curl http://localhost:3000/api/supabase/get-clauses?type=IR&status=Compliant
```

**Response:**
```json
{
  "success": true,
  "count": 15,
  "clauses": [
    {
      "id": "145.A.7(a)(10)",
      "type": "IR",
      "status": "Compliant",
      "confidence": 0.95,
      "findings": 0,
      "created_at": "2025-11-16T10:00:00Z",
      "updated_at": "2025-11-16T10:00:00Z",
      "data": {...}
    }
  ]
}
```

### 3. Update Clause
**PATCH** `/api/supabase/update-clause/{clause_id}`

Update a specific clause's information.

**Request Body:**
```json
{
  "status": "Compliant",
  "confidence": 0.98,
  "findings": 0
}
```

**Response:**
```json
{
  "success": true,
  "message": "Successfully updated clause 145.A.7(a)(10)",
  "updated": {...}
}
```

## Usage Examples

### Example 1: Insert Clauses from AI Analysis

```python
import requests
import json

# Your AI-generated regulation data
clauses_data = {
    "clauses": [
        {
            "id": "145.A.15",
            "title": "Application for organisation certificate",
            "text": "An application for a certificate...",
            "type": "IR",
            "status": "Partial",
            "confidence": 0.78,
            "linked_sections": "145.A.1, 145.A.20",
            "findings": 3
        }
    ]
}

# Insert into Supabase
response = requests.post(
    "http://localhost:3000/api/supabase/insert-clauses",
    json=clauses_data
)

print(response.json())
```

### Example 2: Insert from results.json
```python
import json
import requests

# Load your AI analysis results
with open("results.json") as f:
    results = json.load(f)

# Transform to clause format
clauses = []
for item in results:
    clause = {
        "id": item.get("reg_id"),
        "title": item.get("label"),
        "text": item.get("source_line"),
        "type": "IR",
        "status": "Compliant" if item.get("label") == "allowed" else "Missing",
        "confidence": item.get("confidence", 0),
        "findings": len(item.get("gaps", [])),
        "linked_sections": json.dumps(item.get("evidence_matches", []))
    }
    clauses.append(clause)

# Insert
response = requests.post(
    "http://localhost:3000/api/supabase/insert-clauses",
    json={"clauses": clauses}
)
```

### Example 3: Insert from realregs2.json
```python
import json
import requests

# Load regulation data
with open("sample_data/realregs2.json") as f:
    regulations = json.load(f)

# Transform to clauses
clauses = []
for reg in regulations:
    clause = {
        "id": reg.get("id"),
        "title": reg.get("title"),
        "text": reg.get("text"),
        "type": reg.get("analysis", {}).get("regulation_type", "IR"),
        "status": "Inconclusive",
        "confidence": reg.get("analysis", {}).get("importance_score", 0),
        "findings": 0,
        "regulation_text": reg.get("text")
    }
    clauses.append(clause)

# Insert
response = requests.post(
    "http://localhost:3000/api/supabase/insert-clauses",
    json={"clauses": clauses}
)
print(f"Inserted: {response.json()}")
```

## Running Tests

1. Start your backend server:
```bash
cd backend_api
python run.py
```

2. In another terminal, run the test script:
```bash
python test_supabase_insert.py
```

The test script will:
- ✅ Insert sample clauses
- ✅ Retrieve all clauses
- ✅ Filter clauses by status
- ✅ Update a clause

## Database Schema

The clauses table structure:
```sql
CREATE TABLE clauses (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('IR', 'AMC', 'GM')),
  status TEXT NOT NULL CHECK (status IN ('Compliant', 'Partial', 'Missing', 'Inconclusive')),
  confidence TEXT,
  linked_sections TEXT,
  findings INTEGER DEFAULT 0,
  regulation_text TEXT,
  data JSONB,  -- Stores full JSON data
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Integration with Your Workflow

### Step 1: Generate AI Analysis
Your existing pipeline generates JSON results like:
- `results.json` - Compliance analysis
- `realregs2.json` - Regulation database
- `results_*.json` - Various analysis results

### Step 2: Insert into Supabase
```python
# In your Python script or API endpoint
from app.services.supabase_service import SupabaseService

# Load your AI-generated data
ai_results = load_your_ai_results()

# Insert into Supabase
result = SupabaseService.insert_clauses(ai_results)
```

### Step 3: Query from Frontend
In your Next.js frontend:
```typescript
// Fetch clauses
const response = await fetch('/api/supabase/get-clauses?status=Compliant');
const data = await response.json();

// Filter by type
const irOnly = data.clauses.filter(c => c.type === 'IR');
```

## Troubleshooting

### Connection Error
```
❌ Connection error: Make sure the backend server is running
```
**Solution:** Start the backend:
```bash
cd backend_api && python run.py
```

### Missing Credentials
```
ValueError: Missing Supabase credentials in environment variables
```
**Solution:** Ensure `.env.local` exists in `backend_api/` directory with valid credentials.

### Table Not Found
```
Error: relation "clauses" does not exist
```
**Solution:** Run the Supabase schema migration:
```bash
# In Supabase dashboard, run supabase-schema.sql
```

## Files Modified/Created

- ✅ `backend_api/requirements.txt` - Added supabase, python-dotenv
- ✅ `backend_api/app/__init__.py` - Added dotenv loading
- ✅ `backend_api/app/routes.py` - Added 3 new endpoints
- ✅ `backend_api/app/services/supabase_service.py` - New service layer
- ✅ `test_supabase_insert.py` - Test script

## Next Steps

1. ✅ Run the test script to verify everything works
2. 📤 Load your AI results into Supabase
3. 📊 Build frontend components to display the data
4. 🔄 Automate insertions in your AI pipeline
