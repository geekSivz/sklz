# SKLZ Application Stop Script
# This script stops both backend and frontend servers

Write-Host "[SKLZ] Stopping SKLZ Application..." -ForegroundColor Yellow
Write-Host ""

# Function to kill process by port
function Stop-ProcessOnPort {
    param (
        [int]$Port
    )
    
    $connections = netstat -ano | Select-String ":$Port.*LISTENING"
    
    if ($connections) {
        foreach ($connection in $connections) {
            $parts = $connection -split '\s+'
            $pid = $parts[-1]
            
            if ($pid -and $pid -match '^\d+$') {
                try {
                    Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
                    Write-Host "[SUCCESS] Stopped process on port $Port (PID: $pid)" -ForegroundColor Green
                }
                catch {
                    Write-Host "[WARNING] Could not stop process on port $Port" -ForegroundColor Yellow
                }
            }
        }
    }
    else {
        Write-Host "[INFO] No process found on port $Port" -ForegroundColor Cyan
    }
}

# Stop backend (port 4000)
Write-Host "[INFO] Stopping Backend (Port 4000)..." -ForegroundColor Yellow
Stop-ProcessOnPort -Port 4000

# Stop frontend (port 3000)
Write-Host "[INFO] Stopping Frontend (Port 3000)..." -ForegroundColor Yellow
Stop-ProcessOnPort -Port 3000

Write-Host ""
Write-Host "[DONE] SKLZ servers stopped!" -ForegroundColor Green
Write-Host ""

