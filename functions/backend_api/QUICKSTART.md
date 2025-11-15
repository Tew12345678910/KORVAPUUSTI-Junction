# Firebase Functions - Quick Start Guide

## 🚀 Deployment Steps

### 1. Login to Firebase
```powershell
firebase login
```

### 2. Select or Create Firebase Project
```powershell
# List existing projects
firebase projects:list

# Use existing project
firebase use <project-id>

# Or create new project
firebase projects:create
```

### 3. Set Environment Variables
Set your Google Gemini API key:
```powershell
firebase functions:config:set google.api_key="YOUR_GEMINI_API_KEY_HERE"
```

### 4. Deploy
```powershell
# Option 1: Use the deployment script
.\deploy.ps1

# Option 2: Deploy directly
firebase deploy --only functions
```

### 5. Get Your Function URL
After deployment, Firebase will show your function URL:
```
Function URL: https://us-central1-your-project.cloudfunctions.net/moe_compliance_api
```

## 🧪 Testing

### Test Locally (Before Deployment)
```powershell
# Set environment variable locally
$env:GOOGLE_API_KEY = "YOUR_KEY_HERE"

# Run local server
functions-framework --target=moe_compliance_api --debug
```

Test endpoints:
```powershell
# Health check
Invoke-WebRequest -Uri http://localhost:8080/api/ping

# Upload MOE (requires multipart/form-data)
$form = @{
    file = Get-Item "path/to/moe.pdf"
    orgName = "Test Organization"
    versionLabel = "v1.0"
}
Invoke-WebRequest -Uri http://localhost:8080/api/moe/upload -Method POST -Form $form
```

### Test Deployed Function
Replace `YOUR_FUNCTION_URL` with your actual URL:

```powershell
# Health check
Invoke-WebRequest -Uri https://YOUR_FUNCTION_URL/api/ping

# Start audit
$body = @{
    moeId = "moe_001"
    regulationId = "part-145"
    selectedRequirementIds = @("145.A.25(d)", "145.A.15")
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri https://YOUR_FUNCTION_URL/api/audits -Method POST -Body $body -ContentType "application/json"
$auditId = $response.auditId

# Check progress (poll every 10 seconds)
Invoke-RestMethod -Uri "https://YOUR_FUNCTION_URL/api/audits/$auditId/progress"

# Get final results
Invoke-RestMethod -Uri "https://YOUR_FUNCTION_URL/api/audits/$auditId"
```

## 📊 Monitoring

### View Logs
```powershell
# Stream live logs
firebase functions:log

# View recent logs
firebase functions:log --limit 50

# Filter by function
firebase functions:log --only moe_compliance_api
```

### Firebase Console
Monitor in the browser:
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Go to **Functions** section
4. View metrics, logs, and usage

## 🔧 Configuration

### Update firebase.json
Current configuration:
- **Runtime**: Python 3.11
- **Timeout**: 540s (9 minutes for AI processing)
- **Memory**: 2GB (for PDF processing)

To change, edit `firebase.json`:
```json
{
  "functions": {
    "source": ".",
    "runtime": "python311",
    "timeout": "540s",
    "memory": "2GB"
  }
}
```

### Environment Variables
View current config:
```powershell
firebase functions:config:get
```

Set new variable:
```powershell
firebase functions:config:set key="value"
```

Remove variable:
```powershell
firebase functions:config:unset key
```

## 💰 Cost Estimates

Firebase Functions pricing (pay-as-you-go):
- **Invocations**: $0.40 per million
- **Compute time**: $0.0000025/GB-second
- **Egress**: $0.12/GB

Example calculation for 1,000 audits:
- Duration: ~60s per audit
- Memory: 2GB
- Cost: ~$0.30

**Free tier**: 2M invocations and 400K GB-seconds/month

## 🔒 Security

### Add Authentication (Optional)
Add Firebase Auth to routes.py:
```python
from firebase_admin import auth

def verify_token(request):
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    decoded_token = auth.verify_id_token(token)
    return decoded_token['uid']
```

### CORS Configuration
Update CORS in `app/__init__.py` for production:
```python
CORS(app, origins=['https://yourdomain.com'])
```

## 📝 Frontend Integration

Use the function URL in your frontend:

```javascript
// Example: React/Next.js
const API_BASE_URL = 'https://your-function-url/api';

// Start audit
const response = await fetch(`${API_BASE_URL}/audits`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    moeId: 'moe_001',
    regulationId: 'part-145',
    selectedRequirementIds: ['145.A.25(d)', '145.A.15']
  })
});

const { auditId } = await response.json();

// Poll for progress every 10 seconds
const intervalId = setInterval(async () => {
  const progress = await fetch(`${API_BASE_URL}/audits/${auditId}/progress`);
  const data = await progress.json();
  
  console.log(`Progress: ${data.coverage_percentage}%`);
  console.log(`MOE Coverage: ${data.moe_coverage_percentage}%`);
  
  if (data.status === 'COMPLETED') {
    clearInterval(intervalId);
    // Get final results
    const results = await fetch(`${API_BASE_URL}/audits/${auditId}`);
    console.log(await results.json());
  }
}, 10000);
```

## ❓ Troubleshooting

### Deployment Fails
1. Check Firebase CLI is updated: `npm install -g firebase-tools@latest`
2. Verify you're logged in: `firebase login:list`
3. Check project is selected: `firebase use --add`

### Function Times Out
Increase timeout in firebase.json (max 540s for 1st gen, 3600s for 2nd gen)

### Out of Memory
Increase memory in firebase.json (up to 8GB for 2nd gen)

### CORS Errors
Check CORS configuration in `app/__init__.py` and `main.py`

## 📚 Next Steps

1. **Set up CI/CD**: Automate deployment with GitHub Actions
2. **Add monitoring**: Set up alerts in Firebase Console
3. **Optimize cold starts**: Use min instances for frequently-used functions
4. **Add caching**: Use Cloud Storage or Firestore for audit results
5. **Implement webhooks**: Push results to frontend instead of polling

## 🔗 Useful Links

- [Firebase Functions Docs](https://firebase.google.com/docs/functions)
- [Python Runtime](https://cloud.google.com/functions/docs/concepts/python-runtime)
- [Pricing Calculator](https://firebase.google.com/pricing)
- [Firebase Console](https://console.firebase.google.com)
