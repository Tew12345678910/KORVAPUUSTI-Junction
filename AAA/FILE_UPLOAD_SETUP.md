# Audit File Upload Setup

This feature allows users to upload files to their audits and stores them in Supabase Storage.

## Setup Instructions

### 1. Run Database Migration

Apply the migration to create the `audit_files` table:

```bash
# If using Supabase CLI
supabase migration up

# Or apply the migration manually in Supabase Dashboard
```

The migration file is located at: `supabase/migrations/20251115160000_create_audit_files.sql`

### 2. Create Storage Bucket in Supabase

1. Go to your Supabase project dashboard
2. Navigate to **Storage** in the sidebar
3. Click **New bucket**
4. Create a bucket with these settings:
   - **Name**: `audit-files`
   - **Public bucket**: Enable (so files can be accessed via public URLs)
   - **File size limit**: 50 MB (or adjust as needed)
   - **Allowed MIME types**: Leave empty to allow all types, or specify:
     - `application/pdf`
     - `application/msword`
     - `application/vnd.openxmlformats-officedocument.wordprocessingml.document`
     - `text/plain`

### 3. Configure Storage Policies

After creating the bucket, set up the following policies:

#### Policy 1: Allow authenticated users to upload files
```sql
-- Policy for INSERT (upload)
CREATE POLICY "Users can upload files to their own audits"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'audit-files' AND
  (storage.foldername(name))[1] IN (
    SELECT id::text FROM audits WHERE user_id = auth.uid()
  )
);
```

#### Policy 2: Allow authenticated users to read their files
```sql
-- Policy for SELECT (download/read)
CREATE POLICY "Users can view files from their own audits"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'audit-files' AND
  (storage.foldername(name))[1] IN (
    SELECT id::text FROM audits WHERE user_id = auth.uid()
  )
);
```

#### Policy 3: Allow authenticated users to delete their files
```sql
-- Policy for DELETE
CREATE POLICY "Users can delete files from their own audits"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'audit-files' AND
  (storage.foldername(name))[1] IN (
    SELECT id::text FROM audits WHERE user_id = auth.uid()
  )
);
```

### 4. Verify Setup

1. Navigate to any audit detail page: `/audits/[id]`
2. Click the "Upload file" button next to "Export summary"
3. Select a file (PDF, Word doc, or text file)
4. The file should upload successfully and you'll see a success toast notification

## File Storage Structure

Files are organized in the storage bucket using this structure:
```
audit-files/
  ├── {audit-id}/
  │   ├── {timestamp}_{filename}.pdf
  │   ├── {timestamp}_{filename}.docx
  │   └── ...
```

## Database Schema

The `audit_files` table stores metadata about uploaded files:

- `id`: UUID primary key
- `created_at`: Timestamp when file was uploaded
- `audit_id`: Foreign key to audits table
- `file_name`: Original filename
- `file_path`: Path in storage bucket
- `file_url`: Public URL to access the file
- `file_size`: File size in bytes
- `file_type`: MIME type
- `uploaded_by`: User who uploaded the file

## API Endpoint

**POST** `/api/audits/upload`

Request body (multipart/form-data):
- `file`: File to upload
- `auditId`: UUID of the audit

Response:
```json
{
  "success": true,
  "file": {
    "id": "uuid",
    "audit_id": "uuid",
    "file_name": "document.pdf",
    "file_url": "https://...",
    "file_size": 1024000,
    "file_type": "application/pdf"
  }
}
```

## Security

- Only authenticated users can upload files
- Users can only upload files to audits they own
- Files are validated for type and size before upload
- Maximum file size: 50MB
- Allowed file types: PDF, Word documents (.doc, .docx), and plain text files
