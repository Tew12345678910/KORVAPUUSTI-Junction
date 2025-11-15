# 🎯 Supabase AI JSON Integration - Quick Start

## What Was Added

### 1. Backend API Endpoints
Three new endpoints to manage AI-generated regulation data in Supabase:

- **POST** `/api/supabase/insert-clauses` - Insert AI JSON data
- **GET** `/api/supabase/get-clauses` - Retrieve clauses with optional filters
- **PATCH** `/api/supabase/update-clause/{id}` - Update clause status

### 2. Supabase Service Layer
New module: `backend_api/app/services/supabase_service.py`
- Handles all Supabase database operations
- Manages connection pooling
- Provides clean API for CRUD operations

### 3. Testing & Loading Tools
- `test_supabase_insert.py` - Full test suite for all endpoints
- `load_ai_results_to_supabase.py` - Direct loader for your JSON results

## Quick Start (3 Steps)

### Step 1: Start Backend Server
```bash
cd backend_api
python run.py
```

### Step 2: Load Your AI Results
```bash
# Option A: Use the interactive loader
python load_ai_results_to_supabase.py

# Option B: Use curl to insert data
curl -X POST http://localhost:3000/api/supabase/insert-clauses \
  -H "Content-Type: application/json" \
  -d '{
    "clauses": [
      {
        "id": "145.A.15",
        "title": "Application for organisation certificate",
        "text": "An application for a certificate...",
        "type": "IR",
        "status": "Partial",
        "confidence": 0.78,
        "findings": 3
      }
    ]
  }'
```

### Step 3: Query from Supabase
```bash
# Get all clauses
curl http://localhost:3000/api/supabase/get-clauses

# Filter by status
curl http://localhost:3000/api/supabase/get-clauses?status=Compliant

# Filter by type
curl http://localhost:3000/api/supabase/get-clauses?type=IR
```

## File Structure

```
backend_api/
├── app/
│   ├── __init__.py (updated - now loads .env.local)
│   ├── routes.py (updated - added 3 new endpoints)
│   └── services/
│       └── supabase_service.py (NEW)
└── requirements.txt (updated - added supabase, python-dotenv)

test_supabase_insert.py (NEW - test script)
load_ai_results_to_supabase.py (NEW - data loader)
SUPABASE_AI_INTEGRATION.md (NEW - full documentation)
```

## Database Schema

The clauses table in Supabase:
```
id (TEXT, PRIMARY KEY)
type (TEXT: IR, AMC, GM)
status (TEXT: Compliant, Partial, Missing, Inconclusive)
confidence (TEXT/FLOAT: 0-1)
linked_sections (TEXT: related section IDs)
findings (INTEGER: number of issues)
regulation_text (TEXT: full text)
data (JSONB: entire JSON object)
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
```

## Working with Your Data

### From results.json
```python
import json
import requests

# Load your AI analysis
with open("results.json") as f:
    results = json.load(f)

# Transform to API format
clauses = []
for item in results:
    clauses.append({
        "id": item["reg_id"],
        "title": item["label"],
        "text": item["source_line"],
        "status": "Compliant" if item["label"] == "allowed" else "Missing",
        "confidence": item.get("confidence", 0),
        "findings": len(item.get("gaps", []))
    })

# Insert
response = requests.post(
    "http://localhost:3000/api/supabase/insert-clauses",
    json={"clauses": clauses}
)
```

### From realregs2.json
```python
import json
import requests

# Load regulation database
with open("sample_data/realregs2.json") as f:
    regs = json.load(f)

# Transform
clauses = []
for reg in regs:
    clauses.append({
        "id": reg["id"],
        "title": reg["title"],
        "text": reg["text"],
        "type": "IR",
        "status": "Inconclusive",
        "confidence": float(reg.get("analysis", {}).get("importance_score", 0.5))
    })

# Insert
requests.post("http://localhost:3000/api/supabase/insert-clauses", json={"clauses": clauses})
```

## Testing

Run the complete test suite:
```bash
python test_supabase_insert.py
```

This will:
- ✅ Insert sample clauses
- ✅ Retrieve all clauses
- ✅ Retrieve filtered clauses
- ✅ Update a clause

Expected output:
```
============================================================
Supabase Integration Test Suite
============================================================

⚠️  Make sure your backend server is running!

📤 Inserting clauses into Supabase...
Status Code: 201
Response: {
  "success": true,
  "message": "Successfully inserted 3 clauses",
  "inserted_count": 3
}
✅ Successfully inserted clauses!

📥 Retrieving clauses from Supabase...
✅ Retrieved 3 clauses
...
```

## Environment Variables

Already configured in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://wcpxqrqkcyhhogusuwzr.supabase.co/
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

## Features

✅ **Insert AI-generated JSON** into regulated clauses table
✅ **Query with filters** by type and status
✅ **Update clause data** as analysis progresses
✅ **Store full JSON** in JSONB column for flexibility
✅ **Automatic timestamps** for audit trail
✅ **Error handling** with detailed messages

## Next Steps

1. ✅ Start backend: `cd backend_api && python run.py`
2. ✅ Load data: `python load_ai_results_to_supabase.py`
3. ✅ Test endpoints: `python test_supabase_insert.py`
4. 📊 Build frontend components to display the data
5. 🔄 Integrate into your AI pipeline

## Support

- See `SUPABASE_AI_INTEGRATION.md` for detailed documentation
- Check `backend_api/app/services/supabase_service.py` for implementation details
- Run `python test_supabase_insert.py` for troubleshooting
