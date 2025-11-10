# How to Restart Servers After Updates

## Important: You need to restart BOTH servers after the recent changes

### 1. Stop Current Servers

Press `Ctrl+C` in both terminal windows to stop the servers.

### 2. Restart Backend Server

```bash
cd sklz/backend
npm start
```

**Wait for this message before proceeding:**
```
[SUCCESS] Backend server running on http://localhost:4000
```

### 3. Restart Frontend Server

In a NEW terminal window:
```bash
cd sklz/frontend
npm run dev
```

**Wait for:**
```
Ready on http://localhost:3000
```

### 4. Verify Backend is Working

Open your browser and test the backend:
- Go to: http://localhost:4000
- You should see: `{ "status": "OK", "message": "SKLZ Backend API", "version": "1.0.0" }`

Test the lookups endpoint:
- Go to: http://localhost:4000/lookups/designations
- You should see an array of designations

### 5. Clear Browser Cache

If you still see errors:
1. Open DevTools (F12)
2. Right-click the refresh button
3. Select "Empty Cache and Hard Reload"

## Troubleshooting

### Error: "Unexpected token '<'"
**Cause:** Backend is not running or returning HTML instead of JSON

**Solutions:**
1. Make sure backend is running on port 4000
2. Check terminal for backend errors
3. Restart backend server
4. Clear browser cache

### Error: "Failed to fetch"
**Cause:** Backend not accessible

**Solutions:**
1. Verify backend is running: http://localhost:4000
2. Check if port 4000 is in use by another app
3. Check CORS settings

### Error: "Cannot GET /lookups/..."
**Cause:** Routes not registered properly

**Solutions:**
1. Verify `routes/lookups.js` exists
2. Check `index.js` has: `app.use("/lookups", lookupsRoutes(prisma));`
3. Restart backend

## Quick Restart Script (Windows PowerShell)

Save this as `restart-all.ps1`:

```powershell
# Stop any running processes on ports 3000 and 4000
Write-Host "Stopping processes on ports 3000 and 4000..."
Get-NetTCPConnection -LocalPort 3000,4000 -ErrorAction SilentlyContinue | 
  Select-Object -ExpandProperty OwningProcess -Unique | 
  ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }

Write-Host "Starting backend..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd sklz/backend; npm start"

Start-Sleep -Seconds 5

Write-Host "Starting frontend..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd sklz/frontend; npm run dev"

Write-Host "Servers are starting..."
Write-Host "Backend: http://localhost:4000"
Write-Host "Frontend: http://localhost:3000"
```

Run with: `.\restart-all.ps1`

