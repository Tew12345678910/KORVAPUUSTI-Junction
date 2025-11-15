# Firebase Functions Deployment Guide

## Setup

### 1. Initialize Firebase (if not done)
```bash
firebase login
firebase init functions
```

Select:
- Python as the runtime
- Use existing project or create new one
- Install dependencies: Yes

### 2. Configure Environment Variables

Set your API keys in Firebase:
```bash
firebase functions:config:set google.api_key="YOUR_GEMINI_API_KEY"
```

### 3. Update firebase.json (if needed)

The firebase.json should specify:
```json
{
  "functions": {
    "source": ".",
    "runtime": "python311"
  }
}
```

## Deployment

### Deploy all functions:
```bash
firebase deploy --only functions
```

### Deploy specific function:
```bash
firebase deploy --only functions:moe_compliance_api
```

## Function URL

After deployment, your function will be available at:
```
https://REGION-PROJECT_ID.cloudfunctions.net/moe_compliance_api
```

## API Endpoints

All endpoints are prefixed with the function URL:

### 1. Upload MOE
```
POST /api/moe/upload
Content-Type: multipart/form-data

Body:
- file: PDF file
- orgName: Organization name
- versionLabel: Version (e.g., "v1.0")
```

### 2. Start Audit (Async)
```
POST /api/audits
Content-Type: application/json

Body:
{
  "moeId": "moe_001",
  "regulationId": "part-145",
  "selectedRequirementIds": ["145.A.25(d)", "145.A.15"]
}

Response:
{
  "auditId": "abc-123",
  "status": "IN_PROGRESS",
  "total_requirements": 2
}
```

### 3. Check Progress
```
GET /api/audits/{auditId}/progress

Response:
{
  "status": "IN_PROGRESS",
  "completed": 1,
  "total": 2,
  "coverage_percentage": 50.0,
  "moe_coverage_percentage": 0.8,
  "covered_regulations": 1,
  "uncovered_regulations": 128
}
```

### 4. Get Results
```
GET /api/audits/{auditId}

Response:
{
  "auditId": "abc-123",
  "status": "COMPLETED",
  "findings": [...],
  "coverage_report": {
    "coverage_stats": {
      "total_regulations": 129,
      "covered_regulations": 2,
      "coverage_percentage": 1.6,
      "compliance_percentage": 100.0
    },
    "uncovered_regulations": [...],
    "non_compliant_regulations": [...]
  }
}
```

### 5. Health Check
```
GET /api/ping

Response: "pong"
```

## Environment Variables

Set in Firebase:
```bash
firebase functions:config:set google.api_key="YOUR_KEY"
```

Access in code:
```python
import os
api_key = os.environ.get('GOOGLE_API_KEY')
```

## Local Testing

Run locally before deploying:
```bash
functions-framework --target=moe_compliance_api --debug
```

Test endpoints:
```bash
curl http://localhost:8080/api/ping
```

## Monitoring

View logs:
```bash
firebase functions:log
```

View specific function logs:
```bash
firebase functions:log --only moe_compliance_api
```

## Troubleshooting

### Issue: Function timeout
**Solution**: Increase timeout in firebase.json:
```json
{
  "functions": {
    "source": ".",
    "runtime": "python311",
    "timeout": "540s"
  }
}
```

### Issue: Memory limit
**Solution**: Increase memory:
```json
{
  "functions": {
    "source": ".",
    "runtime": "python311",
    "memory": "2GB"
  }
}
```

### Issue: CORS errors
**Solution**: CORS headers are already configured in main.py

## Cost Optimization

1. **Use 2nd gen functions** for better cold start performance
2. **Set min instances to 0** for development (already default)
3. **Monitor usage** in Firebase Console > Functions

## Production Checklist

- [ ] Set all environment variables
- [ ] Configure proper CORS origins (not *)
- [ ] Set appropriate timeout (540s for AI processing)
- [ ] Set memory to 2GB for PDF processing
- [ ] Enable authentication if needed
- [ ] Set up monitoring alerts
- [ ] Test all endpoints
- [ ] Document API for frontend team
