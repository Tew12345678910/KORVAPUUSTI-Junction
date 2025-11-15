# Ngrok tunnel script for local Flask backend
$ngrokPath = "$env:LOCALAPPDATA\ngrok-latest\ngrok.exe"

Write-Host "Starting ngrok tunnel on port 5000..." -ForegroundColor Cyan
Write-Host "Make sure your Flask app is running first!" -ForegroundColor Yellow
Write-Host ""

& $ngrokPath http 5000
