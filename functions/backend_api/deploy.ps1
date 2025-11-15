# Firebase Functions Deployment Script (PowerShell)
# This script deploys the MOE Compliance Checker API to Firebase Functions

Write-Host "🚀 Starting Firebase Functions deployment..." -ForegroundColor Cyan

# Check if Firebase CLI is installed
if (-not (Get-Command firebase -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Firebase CLI not found. Install it with: npm install -g firebase-tools" -ForegroundColor Red
    exit 1
}

# Check if logged in
Write-Host "📝 Checking Firebase authentication..." -ForegroundColor Yellow
firebase login:list

# Set environment variables (if needed)
Write-Host "🔧 Environment variables..." -ForegroundColor Yellow
Write-Host "   To set API key: firebase functions:config:set google.api_key=YOUR_KEY" -ForegroundColor Gray

# Deploy to Firebase
Write-Host "📦 Deploying functions..." -ForegroundColor Yellow
firebase deploy --only functions

# Check deployment status
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Deployment successful!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📋 Function URL:" -ForegroundColor Cyan
    firebase functions:list
    Write-Host ""
    Write-Host "📊 View logs:" -ForegroundColor Cyan
    Write-Host "   firebase functions:log" -ForegroundColor Gray
    Write-Host ""
    Write-Host "🧪 Test the API:" -ForegroundColor Cyan
    Write-Host "   Invoke-WebRequest -Uri https://REGION-PROJECT_ID.cloudfunctions.net/moe_compliance_api/api/ping" -ForegroundColor Gray
} else {
    Write-Host "❌ Deployment failed!" -ForegroundColor Red
    exit 1
}
