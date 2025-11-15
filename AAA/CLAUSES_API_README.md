# Clauses API Documentation

## Overview
This API provides endpoints to manage and query aviation regulation clauses in the Supabase database.

## Database Schema

The `clauses` table has been added to your Supabase database with the following structure:

```sql
CREATE TABLE clauses (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('IR', 'AMC', 'GM')),
  status TEXT NOT NULL CHECK (status IN ('Compliant', 'Partial', 'Missing', 'Inconclusive')),
  confidence TEXT,
  linked_sections TEXT,
  findings INTEGER DEFAULT 0,
  regulation_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Setup Instructions

### 1. Update Database Schema
Run the setup endpoint to create the clauses table:
```bash
POST http://localhost:3000/api/setup-database
```

### 2. Seed Mock Data
Populate the database with 12 mock clauses:
```bash
POST http://localhost:3000/api/seed-clauses
```

This will insert clauses like:
- 145.A.30(e) - Missing (89% confidence)
- 145.A.30(g) - Compliant (94% confidence)
- 145.A.42(a) - Partial (76% confidence)
- And 9 more...

## API Endpoints

### GET /api/clauses
Fetch clauses with optional filtering.

**Query Parameters:**
- `status` - Filter by status: `compliant`, `partial`, `missing`, `inconclusive`, or `all` (default)
- `type` - Filter by type: `ir`, `amc`, `gm`, or `all` (default)
- `search` - Search in clause ID or regulation text

**Examples:**
```bash
# Get all clauses
GET /api/clauses

# Get only missing clauses
GET /api/clauses?status=missing

# Get only IR type clauses
GET /api/clauses?type=ir

# Search for specific clause
GET /api/clauses?search=145.A.30

# Combine filters
GET /api/clauses?status=partial&type=amc
```

**Response:**
```json
{
  "success": true,
  "count": 12,
  "data": [
    {
      "id": "145.A.30(e)",
      "type": "IR",
      "status": "Missing",
      "confidence": "89%",
      "linked_sections": "None",
      "findings": 2,
      "regulation_text": "The organisation shall ensure...",
      "created_at": "2025-11-15T10:00:00Z",
      "updated_at": "2025-11-15T10:00:00Z"
    }
  ]
}
```

### POST /api/clauses
Update a clause's status or findings.

**Request Body:**
```json
{
  "id": "145.A.30(e)",
  "status": "Compliant",
  "findings": 0
}
```

**Response:**
```json
{
  "success": true,
  "message": "Clause updated successfully",
  "data": {
    "id": "145.A.30(e)",
    "status": "Compliant",
    "findings": 0,
    ...
  }
}
```

## Usage in React Components

### Fetching Clauses
```typescript
import { useEffect, useState } from 'react';

function ClausesList() {
  const [clauses, setClauses] = useState([]);

  useEffect(() => {
    async function fetchClauses() {
      const response = await fetch('/api/clauses?status=missing');
      const result = await response.json();
      if (result.success) {
        setClauses(result.data);
      }
    }
    fetchClauses();
  }, []);

  return (
    <div>
      {clauses.map(clause => (
        <div key={clause.id}>{clause.id} - {clause.status}</div>
      ))}
    </div>
  );
}
```

### Updating a Clause
```typescript
async function updateClause(id: string, status: string) {
  const response = await fetch('/api/clauses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, status })
  });
  
  const result = await response.json();
  if (result.success) {
    console.log('Updated successfully');
  }
}
```

## Direct Supabase Access

You can also query the database directly using the Supabase client:

```typescript
import { createClient } from '@/lib/supabase/client';

async function getClauses() {
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from('clauses')
    .select('*')
    .eq('status', 'Missing')
    .order('id');
    
  return data;
}
```

## Files Created

1. **`supabase-schema.sql`** - Updated with clauses table schema
2. **`mock-clauses-data.sql`** - SQL insert statements for mock data
3. **`app/api/seed-clauses/route.ts`** - Endpoint to seed mock data
4. **`app/api/clauses/route.ts`** - GET and POST endpoints for clauses
5. **`lib/database.types.ts`** - Updated TypeScript types for clauses table

## Next Steps

1. Run the database setup endpoint
2. Run the seed endpoint to populate data
3. Use the GET endpoint to fetch clauses in your components
4. Replace mock data in `ClauseCoverageTab.tsx` with real API calls
