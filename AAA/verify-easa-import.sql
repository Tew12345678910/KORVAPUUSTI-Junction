-- Check total count of regulations
SELECT COUNT(*) as total_regulations FROM regulations;

-- Check regulations by version
SELECT version, COUNT(*) as count 
FROM regulations 
GROUP BY version 
ORDER BY version DESC;

-- Check sample regulations with requirements
SELECT 
  id, 
  title, 
  version,
  jsonb_array_length(parsed->'requirements') as requirement_count,
  analysis->>'category' as category,
  analysis->>'required_for_part145' as required_for_part145
FROM regulations 
WHERE jsonb_array_length(parsed->'requirements') > 0
LIMIT 10;

-- Check regulations with MUST requirements
SELECT 
  id, 
  title,
  req->>'normativity' as normativity,
  req->>'req_text' as requirement_text
FROM regulations,
jsonb_array_elements(parsed->'requirements') as req
WHERE req->>'normativity' = 'MUST'
LIMIT 5;
