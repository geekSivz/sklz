# Stop all Node.js processes
Write-Host "Stopping all Node.js processes..." -ForegroundColor Yellow
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2

# Navigate to backend
Set-Location -Path "backend"

# Start backend
Write-Host "`nStarting backend server..." -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
npm start

