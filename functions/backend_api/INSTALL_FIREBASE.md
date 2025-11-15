# Firebase CLI Installation Guide

The npm installation is having issues. Here are alternative methods to install Firebase CLI:

## Method 1: Standalone Binary (Recommended for Windows)

### Download and install the standalone binary:

1. Download Firebase CLI from: https://firebase.tools/bin/win/instant/latest
2. Or run this PowerShell command:

```powershell
# Download Firebase CLI installer
Invoke-WebRequest -Uri "https://firebase.tools/bin/win/instant/latest" -OutFile "$env:TEMP\firebase-tools.exe"

# Run the installer
Start-Process "$env:TEMP\firebase-tools.exe"
```

3. Follow the installation wizard
4. Restart your terminal after installation

## Method 2: Using Chocolatey (if you have it installed)

```powershell
choco install firebase-cli
```

## Method 3: NPX (Run without installing)

If the global install continues to fail, you can use `npx` to run Firebase commands without installing globally:

```powershell
# Login
npx firebase-tools login

# Deploy
npx firebase-tools deploy --only functions

# Use any firebase command
npx firebase-tools <command>
```

## Method 4: Install in Project Locally

Instead of global installation:

```powershell
cd D:\Kooodaus\JunctionBackend\backend_api
npm install firebase-tools --save-dev

# Then use it via npx or npm scripts
npx firebase login
```

## Verify Installation

After installing, verify it works:

```powershell
firebase --version
```

You should see something like: `13.x.x`

## Next Steps After Installation

1. **Login to Firebase:**
   ```powershell
   firebase login
   ```

2. **Initialize your project:**
   ```powershell
   cd D:\Kooodaus\JunctionBackend\backend_api
   firebase init functions
   ```
   - Select: Use existing project or create new
   - Language: Python
   - Install dependencies: Yes

3. **Set environment variables:**
   ```powershell
   firebase functions:config:set google.api_key="YOUR_GEMINI_API_KEY"
   ```

4. **Deploy:**
   ```powershell
   firebase deploy --only functions
   ```

## Common Issues

### Issue: "firebase is not recognized"
**Solution**: Restart your terminal or add Firebase to PATH manually:
- Default location: `C:\Users\<USERNAME>\AppData\Roaming\npm\`

### Issue: NPM installation hangs
**Solution**: Use the standalone installer or npx method instead

### Issue: Permission errors
**Solution**: Run PowerShell as Administrator

## Quick Start with NPX (No Installation Required)

If you want to skip installation entirely:

```powershell
# Set up alias for convenience (optional)
function firebase { npx firebase-tools @args }

# Now you can use firebase commands
firebase login
firebase deploy --only functions
```
