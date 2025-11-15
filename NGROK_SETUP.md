# Ngrok Setup Guide

## ✅ Installation Complete

Ngrok has been installed successfully via `winget`.

## 🔄 Next Steps

1. **Restart your PowerShell terminal** (close and reopen)
   - This is required for the PATH environment variable to update

2. **Verify installation:**
   ```powershell
   ngrok version
   ```

3. **Sign up for ngrok account** (free):
   - Go to: https://dashboard.ngrok.com/signup
   - Get your authtoken

4. **Configure ngrok:**
   ```powershell
   ngrok config add-authtoken YOUR_AUTHTOKEN
   ```

## 🚀 Usage with Your Backend

### Option 1: Expose Local Flask App

If running backend locally:
```powershell
# Terminal 1: Start your Flask app
python backend_api/run.py

# Terminal 2: Create tunnel
ngrok http 5000
```

### Option 2: Already Using Firebase Functions

Since your API is deployed to Firebase, you don't need ngrok for that!
Your API is already publicly accessible at:
```
https://moe-compliance-api-67l2d3runa-uc.a.run.app
```

## 📝 Ngrok Commands

**Basic tunnel:**
```powershell
ngrok http 5000
```

**Custom subdomain** (requires paid plan):
```powershell
ngrok http --subdomain=my-moe-api 5000
```

**Inspect requests:**
- Open http://localhost:4040 in browser
- Shows all requests/responses in real-time

**Save config:**
```powershell
# Add to ngrok.yml
ngrok config edit
```

## 💡 When to Use Ngrok

✅ **Use ngrok when:**
- Testing local backend with remote frontend
- Sharing dev environment with team
- Testing webhooks from external services
- Mobile app testing (access localhost from phone)

❌ **Don't need ngrok when:**
- Using Firebase Functions (already public)
- Frontend and backend both local
- Production deployment

## 🔗 Your Current Setup

- **Backend API:** Deployed to Firebase ✅
- **Frontend:** Not using for now ✅
- **Local dev:** Use ngrok to expose local Flask

## Example: Test Local Backend

```powershell
# 1. Start Flask locally
cd D:\Kooodaus\JunctionBackend\backend_api
python run.py

# 2. In another terminal, expose with ngrok
ngrok http 5000

# 3. Use the ngrok URL (e.g., https://abc123.ngrok.io)
#    instead of http://localhost:5000
```

---

**Resources:**
- Ngrok Dashboard: https://dashboard.ngrok.com
- Docs: https://ngrok.com/docs
