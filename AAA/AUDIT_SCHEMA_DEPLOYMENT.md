# Audit Database Schema Deployment Guide

This guide explains how to deploy the audit database schema to Supabase using the Supabase CLI.

## Prerequisites

- Supabase CLI installed (`npm install -g supabase`)
- Supabase project created
- Environment variables configured

## Database Structure

The audit system consists of three main tables:

### 1. `audits`
Main audit records containing:
- Basic information (title, organization, regulation)
- Status tracking (draft, in_progress, completed, archived)
- Metrics (coverage percentage, compliance counts)
- MOE version and regulation references

### 2. `audit_clauses`
Individual clause evaluations for each audit:
- Links to specific regulation clauses
- Compliance status (Compliant, Partial, Missing, Inconclusive)
- AI confidence levels
- Findings count and severity
- MOE section references

### 3. `audit_clause_findings`
Detailed findings for each evaluated clause:
- Finding title and description
- Severity levels (High, Medium, Low, Info)
- Document location (page, section)
- Resolution tracking

## Deployment Steps

### 1. Link to Your Supabase Project

```bash
supabase link --project-ref YOUR_PROJECT_REF
```

You can find your project reference in your Supabase dashboard URL:
`https://supabase.com/dashboard/project/YOUR_PROJECT_REF`

### 2. Push Migrations to Supabase

```bash
supabase db push
```

This will apply all migrations in the `supabase/migrations/` directory in order:
- `20251115141250_create_base_schema.sql` (if exists)
- `20251115142110_add_regulations_and_update_audits.sql` (if exists)
- `20251115143000_create_audits_schema.sql` (new audit schema)

### 3. Verify Deployment

```bash
supabase db diff
```

If everything is deployed correctly, this should show no differences.

### Alternative: Supabase Dashboard

If you prefer using the web interface:

1. Go to https://supabase.com/dashboard
2. Select your project
3. Navigate to SQL Editor
4. Copy and paste contents from `supabase/migrations/20251115143000_create_audits_schema.sql`
5. Click "Run"

### Verify Tables Created

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('audits', 'audit_clauses', 'audit_clause_findings');
```

## Seeding Mock Data

### Option 1: API Route (Recommended)

1. **Login to your application**

2. **Make a POST request to seed endpoint**:
   ```bash
   curl -X POST http://localhost:3000/api/seed-audits \
     -H "Cookie: your-session-cookie"
   ```

   Or visit the endpoint in your browser after logging in:
   ```
   http://localhost:3000/api/seed-audits
   ```

This will create 12 sample audits with associated clause evaluations and findings.

### Option 2: Manual SQL (Supabase Dashboard)

1. **Get Your User ID**:
   ```sql
   SELECT id FROM auth.users LIMIT 1;
   ```

2. **Update Mock Data File**:
   - Open `mock-audits-data.sql`
   - Replace `USER_ID_HERE` with your actual user ID

3. **Run in SQL Editor**:
   - Copy and paste the updated SQL
   - Execute

## Schema Features

### Row Level Security (RLS)
All tables have RLS enabled:
- Users can only view/modify their own audits
- Clauses and findings are accessible only through owned audits

### Auto-Update Triggers
- `updated_at` timestamp automatically updates on record changes

### Automatic Metrics Calculation
- Audit metrics (coverage %, compliance counts) update automatically when clauses change
- Implemented via database triggers

### Indexes
Optimized indexes for:
- User-based queries
- Status filtering
- Audit clause lookups
- Finding severity queries

## Data Model Relationships

```
audits (1) ──── (many) audit_clauses (1) ──── (many) audit_clause_findings
   │
   └──── (optional) organizations
```

## API Integration

After deployment, update your application to fetch from Supabase:

```typescript
// Fetch all audits for current user
const { data: audits } = await supabase
  .from('audits')
  .select('*')
  .order('updated_at', { ascending: false });

// Fetch audit with clauses
const { data: audit } = await supabase
  .from('audits')
  .select(`
    *,
    audit_clauses (
      *,
      audit_clause_findings (*)
    )
  `)
  .eq('id', auditId)
  .single();
```

## Troubleshooting

### Tables Not Created
- Verify Supabase credentials
- Check SQL Editor for specific error messages
- Ensure migrations run in correct order

### RLS Policy Issues
- Verify user is authenticated
- Check user_id matches auth.uid()
- Review policies in Supabase Dashboard → Authentication → Policies

### Mock Data Not Inserting
- Ensure database schema is created first
- Verify user_id exists in auth.users
- Check for unique constraint violations (audit IDs)

## Quick Start Commands

```bash
# 1. Link to your project
supabase link --project-ref YOUR_PROJECT_REF

# 2. Push migrations
supabase db push

# 3. Verify deployment
supabase db diff

# 4. (Optional) Reset database if needed
supabase db reset
```

## Next Steps

1. ✅ Deploy schema to Supabase using CLI
2. Seed mock data via API route
3. Update application components to use Supabase client
4. Test CRUD operations
5. Verify RLS policies work correctly

## Files Reference

- `supabase/migrations/20251115143000_create_audits_schema.sql` - Main audit schema
- `mock-audits-data.sql` - Sample audit data (for reference)
- `app/api/seed-audits/route.ts` - API endpoint for seeding mock data
