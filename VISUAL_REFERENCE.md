# 📋 Supabase Integration - Visual Reference

## 🎯 What You Can Do Now

### Insert AI JSON → Supabase
```
Your AI Results (results.json, realregs2.json, etc.)
              ↓
    Transform to clause format
              ↓
    POST /api/supabase/insert-clauses
              ↓
    Supabase clauses table
              ↓
    Query from frontend/API
```

---

## 🚀 Three Ways to Insert Data

### Option 1: Direct Loader (Easiest)
```bash
python direct_supabase_loader.py
# Select: 1) results.json, 2) realregs2.json, or 3) Both
```
✅ No backend needed  
✅ Fastest  
❌ One-time use

### Option 2: Backend API (Production Ready)
```bash
# Terminal 1
cd backend_api && python run.py

# Terminal 2
python load_ai_results_to_supabase.py
```
✅ Production-ready  
✅ Can integrate with UI  
❌ Need to run backend

### Option 3: Direct curl (Testing)
```bash
curl -X POST http://localhost:3000/api/supabase/insert-clauses \
  -H "Content-Type: application/json" \
  -d '{"clauses": [...]}'
```
✅ Good for testing  
✅ No Python setup  
❌ Manual data entry

---

## 📊 Data Flow Examples

### From results.json
```
{
  "reg_id": "R-001",
  "label": "allowed",
  "source_line": "Personnel must wear safety boots",
  "confidence": 0.95,
  "gaps": []
}
       ↓
{
  "id": "R-001",
  "title": "allowed",
  "text": "Personnel must wear safety boots",
  "status": "Compliant",     ← "allowed" becomes Compliant
  "confidence": 0.95,
  "findings": 0              ← len(gaps)
}
```

### From realregs2.json
```
{
  "id": "145.A.15",
  "title": "Application for certificate",
  "text": "An application for a certificate...",
  "analysis": {
    "importance_score": 0.78
  }
}
       ↓
{
  "id": "145.A.15",
  "title": "Application for certificate",
  "text": "An application for a certificate...",
  "type": "IR",
  "status": "Inconclusive",
  "confidence": 0.78,
  "findings": 0
}
```

---

## 🔍 Query Examples

### Get all clauses
```bash
curl http://localhost:3000/api/supabase/get-clauses
```
Returns: All 100+ clauses

### Get compliant clauses only
```bash
curl "http://localhost:3000/api/supabase/get-clauses?status=Compliant"
```

### Get missing clauses
```bash
curl "http://localhost:3000/api/supabase/get-clauses?status=Missing"
```

### Get IR type regulations
```bash
curl "http://localhost:3000/api/supabase/get-clauses?type=IR"
```

### Get compliant IR regulations
```bash
curl "http://localhost:3000/api/supabase/get-clauses?type=IR&status=Compliant"
```

---

## ✏️ Update Examples

### Mark a clause as compliant
```bash
curl -X PATCH http://localhost:3000/api/supabase/update-clause/145.A.15 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "Compliant",
    "confidence": "0.95",
    "findings": 0
  }'
```

### Update confidence score
```bash
curl -X PATCH http://localhost:3000/api/supabase/update-clause/R-001 \
  -H "Content-Type: application/json" \
  -d '{"confidence": "0.98"}'
```

---

## 📈 Query Combinations

| Use Case | Query |
|----------|-------|
| All compliant regulations | `?status=Compliant` |
| Missing items | `?status=Missing` |
| High confidence | `?status=Compliant&type=IR` |
| Needs review | `?status=Partial` |
| All IR type | `?type=IR` |
| All AMC references | `?type=AMC` |
| All guidance material | `?type=GM` |

---

## 🗂️ Database Structure

```
clauses Table
├── id (TEXT, PK)           → "145.A.15"
├── type (TEXT)             → "IR", "AMC", "GM"
├── status (TEXT)           → "Compliant", "Partial", "Missing", "Inconclusive"
├── confidence (TEXT)       → "0.95"
├── linked_sections (TEXT)  → "145.A.1, 145.A.20"
├── findings (INTEGER)      → 3, 0, 5
├── regulation_text (TEXT)  → Full text content
├── data (JSONB)            → Original JSON
├── created_at (TIMESTAMP)  → Auto-set
└── updated_at (TIMESTAMP)  → Auto-updated
```

---

## 🔄 Complete Workflow

```
Step 1: Generate AI Analysis
   ↓
   Your AI pipeline creates:
   - results.json (compliance analysis)
   - realregs2.json (regulation database)
   
Step 2: Transform Data
   ↓
   Convert to clause format with:
   - id, title, text, type, status, confidence, findings
   
Step 3: Insert into Supabase
   ↓
   POST /api/supabase/insert-clauses
   or
   python direct_supabase_loader.py
   
Step 4: Query from Frontend
   ↓
   GET /api/supabase/get-clauses?filters
   
Step 5: Display in UI
   ↓
   Build components to show clauses, compliance status, etc.
   
Step 6: Monitor & Update
   ↓
   PATCH /api/supabase/update-clause/{id}
   Track changes over time
```

---

## 💻 Command Reference

### Start Backend
```bash
cd backend_api && python run.py
```

### Run Tests
```bash
python test_supabase_insert.py
```

### Insert All Data (Direct)
```bash
python direct_supabase_loader.py
# Select option 3 for both files
```

### Insert from Python Script
```python
from app.services.supabase_service import SupabaseService

clauses = [...]  # Your data
result = SupabaseService.insert_clauses(clauses)
print(result)  # {'success': True, 'inserted_count': 50}
```

### Insert from curl
```bash
curl -X POST http://localhost:3000/api/supabase/insert-clauses \
  -H "Content-Type: application/json" \
  -d '{"clauses": [...]}'
```

---

## ✅ Checklist

### Setup
- [ ] Install dependencies: `pip install -r requirements.txt`
- [ ] Verify `.env.local` has Supabase credentials
- [ ] Run backend: `cd backend_api && python run.py`

### Testing
- [ ] Run tests: `python test_supabase_insert.py`
- [ ] Verify all 4 tests pass

### Data Loading
- [ ] Load data: `python direct_supabase_loader.py`
- [ ] Select option 3 to load both files
- [ ] Verify count of inserted items

### Verification
- [ ] Query data: `curl http://localhost:3000/api/supabase/get-clauses`
- [ ] Filter by status: `curl "...?status=Compliant"`
- [ ] Filter by type: `curl "...?type=IR"`

### Integration
- [ ] Build frontend components
- [ ] Add update functionality
- [ ] Integrate with existing UI

---

## 🎓 Key Concepts

**Clauses Table**
- Stores regulation compliance data
- Each row = one regulation or requirement
- JSONB column stores full original data

**Status Levels**
- `Compliant` - Organization meets requirement
- `Partial` - Partially meets requirement
- `Missing` - Doesn't meet requirement
- `Inconclusive` - Need more analysis

**Confidence**
- 0.0 - 1.0 float value
- AI confidence in its assessment
- Higher = more confident

**Findings**
- Integer count of issues found
- 0 = no issues
- > 0 = issues to address

---

## 🚀 Next Steps

1. ✅ Run: `python direct_supabase_loader.py`
2. ✅ Test: `python test_supabase_insert.py`
3. ✅ Query: `curl http://localhost:3000/api/supabase/get-clauses`
4. 📊 Build frontend display component
5. 🔄 Add update UI to mark items complete
6. 📈 Create reports/dashboards
7. 🚀 Deploy to production

---

## 📚 Related Files

- **API Docs:** `SUPABASE_AI_INTEGRATION.md`
- **Quick Start:** `QUICKSTART_SUPABASE.md`
- **Complete Guide:** `IMPLEMENTATION_COMPLETE.md`
- **Loader Script:** `direct_supabase_loader.py`
- **Test Suite:** `test_supabase_insert.py`
- **Service Code:** `backend_api/app/services/supabase_service.py`

---

## 🎯 Summary

You now have a complete system to:
✅ Insert AI-generated JSON into Supabase  
✅ Query clauses with flexible filters  
✅ Update clause status and metadata  
✅ Track historical changes  
✅ Integrate with your frontend  

**Ready to go!** 🚀
