-- Change regulation_name from TEXT to TEXT[] to support multiple regulations
-- This allows audits to be associated with multiple regulation sources

ALTER TABLE audits 
DROP COLUMN IF EXISTS regulation_name;

ALTER TABLE audits 
ADD COLUMN regulation_names TEXT[];

-- Update existing audits with regulation_id to have it in the array
UPDATE audits 
SET regulation_names = ARRAY[regulation_id]
WHERE regulation_id IS NOT NULL;

-- Add index for better query performance on regulation_names
CREATE INDEX IF NOT EXISTS idx_audits_regulation_names ON audits USING GIN(regulation_names);

-- Add comment to the column
COMMENT ON COLUMN audits.regulation_names IS 'Array of regulation sources/names that this audit covers';
