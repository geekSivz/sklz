# SKLZ Application Startup Script
# This script starts both backend and frontend servers

Write-Host "[SKLZ] Starting SKLZ Application..." -ForegroundColor Cyan
Write-Host ""

# Check if we're in the correct directory
if (!(Test-Path "backend") -or !(Test-Path "frontend")) {
    Write-Host "[ERROR] Please run this script from the sklz root directory" -ForegroundColor Red
    exit 1
}

# Start Backend Server
Write-Host "[INFO] Starting Backend Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
    cd '$PWD\backend'
    Write-Host '==================================' -ForegroundColor Green
    Write-Host '   SKLZ BACKEND SERVER' -ForegroundColor Green
    Write-Host '==================================' -ForegroundColor Green
    Write-Host ''
    Write-Host 'Starting on http://localhost:4000' -ForegroundColor Cyan
    Write-Host ''
    node index.js
"@

# Wait for backend to start
Write-Host "[INFO] Waiting for backend to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# Start Frontend Server
Write-Host "[INFO] Starting Frontend Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
    cd '$PWD\frontend'
    Write-Host '==================================' -ForegroundColor Green
    Write-Host '   SKLZ FRONTEND SERVER' -ForegroundColor Green
    Write-Host '==================================' -ForegroundColor Green
    Write-Host ''
    Write-Host 'Starting on http://localhost:3000' -ForegroundColor Cyan
    Write-Host ''
    npm run dev
"@

# Display success message
Write-Host ""
Write-Host "[SUCCESS] Servers are starting!" -ForegroundColor Green
Write-Host ""
Write-Host "[INFO] Access Points:" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "   Backend:  http://localhost:4000" -ForegroundColor White
Write-Host ""
Write-Host "[NOTE] Keep both terminal windows open!" -ForegroundColor Yellow
Write-Host "[STOP] To stop: Press Ctrl+C in each terminal or run .\stop.ps1" -ForegroundColor Yellow
Write-Host ""
Write-Host "[INFO] Opening browser in 5 seconds..." -ForegroundColor Cyan

Start-Sleep -Seconds 5
Start-Process "http://localhost:3000"

Write-Host "[DONE] Enjoy using SKLZ!" -ForegroundColor Green

