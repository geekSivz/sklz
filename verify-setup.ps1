# Verification Script for SKLZ Backend Setup
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "SKLZ Backend Verification Script" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check if backend is running
Write-Host "1. Checking if backend is running on port 4000..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:4000" -UseBasicParsing -TimeoutSec 5
    $content = $response.Content | ConvertFrom-Json
    if ($content.status -eq "OK") {
        Write-Host "   ✓ Backend is running!" -ForegroundColor Green
        Write-Host "     Version: $($content.version)" -ForegroundColor Gray
    }
} catch {
    Write-Host "   ✗ Backend is NOT running!" -ForegroundColor Red
    Write-Host "   Please start backend with: cd sklz/backend; npm start" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Check lookups/designations endpoint
Write-Host "2. Checking /lookups/designations endpoint..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:4000/lookups/designations" -UseBasicParsing -TimeoutSec 5
    $designations = $response.Content | ConvertFrom-Json
    Write-Host "   ✓ Designations endpoint working!" -ForegroundColor Green
    Write-Host "     Found $($designations.Count) designations" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ Designations endpoint failed!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Check lookups/departments endpoint
Write-Host "3. Checking /lookups/departments endpoint..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:4000/lookups/departments" -UseBasicParsing -TimeoutSec 5
    $departments = $response.Content | ConvertFrom-Json
    Write-Host "   ✓ Departments endpoint working!" -ForegroundColor Green
    Write-Host "     Found $($departments.Count) departments" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ Departments endpoint failed!" -ForegroundColor Red
}

Write-Host ""

# Check lookups/standards endpoint
Write-Host "4. Checking /lookups/standards endpoint..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:4000/lookups/standards" -UseBasicParsing -TimeoutSec 5
    $standards = $response.Content | ConvertFrom-Json
    Write-Host "   ✓ Standards endpoint working!" -ForegroundColor Green
    Write-Host "     Found $($standards.Count) standards" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ Standards endpoint failed!" -ForegroundColor Red
}

Write-Host ""

# Check lookups/sections endpoint
Write-Host "5. Checking /lookups/sections endpoint..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:4000/lookups/sections" -UseBasicParsing -TimeoutSec 5
    $sections = $response.Content | ConvertFrom-Json
    Write-Host "   ✓ Sections endpoint working!" -ForegroundColor Green
    Write-Host "     Found $($sections.Count) sections" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ Sections endpoint failed!" -ForegroundColor Red
}

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Verification Complete!" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "If all checks passed, you can now access:" -ForegroundColor Green
Write-Host "  Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "  Backend:  http://localhost:4000" -ForegroundColor Cyan
Write-Host ""

