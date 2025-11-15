#!/bin/bash

# Firebase Functions Deployment Script
# This script deploys the MOE Compliance Checker API to Firebase Functions

echo "🚀 Starting Firebase Functions deployment..."

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo "❌ Firebase CLI not found. Install it with: npm install -g firebase-tools"
    exit 1
fi

# Check if logged in
echo "📝 Checking Firebase authentication..."
firebase login:list

# Set environment variables (if needed)
echo "🔧 Setting environment variables..."
# Uncomment and set your API key:
# firebase functions:config:set google.api_key="YOUR_GEMINI_API_KEY"

# Deploy to Firebase
echo "📦 Deploying functions..."
firebase deploy --only functions

# Check deployment status
if [ $? -eq 0 ]; then
    echo "✅ Deployment successful!"
    echo ""
    echo "📋 Function URL:"
    firebase functions:list
    echo ""
    echo "📊 View logs:"
    echo "   firebase functions:log"
    echo ""
    echo "🧪 Test the API:"
    echo "   curl https://REGION-PROJECT_ID.cloudfunctions.net/moe_compliance_api/api/ping"
else
    echo "❌ Deployment failed!"
    exit 1
fi
