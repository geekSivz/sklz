# Quick Fix for Lookups Routes - MUST READ

## ⚠️ CRITICAL: You MUST Restart the Backend Server!

The lookups routes were not working because of an indentation error in the code. This has been **FIXED**, but you **MUST restart the backend** for it to work.

## How to Fix (3 Steps)

### Step 1: Stop the Backend Server
In the terminal running the backend, press:
```
Ctrl + C
```

### Step 2: Restart the Backend
```powershell
cd sklz/backend
npm start
```

**Wait for this message:**
```
[SUCCESS] Backend server running on http://localhost:4000
```

### Step 3: Test the Endpoints
Open your browser and visit:
- http://localhost:4000/lookups/designations
- http://localhost:4000/lookups/departments
- http://localhost:4000/lookups/standards
- http://localhost:4000/lookups/sections

**You should see JSON data, NOT an HTML error page!**

## What Was Wrong?

The `routes/lookups.js` file had incorrect indentation. All the router definitions were OUTSIDE the exported function, so Express couldn't register them.

**Before (❌ Broken):**
```javascript
module.exports = (prisma) => {
  const router = express.Router();

// Routes were here (wrong indentation)
router.get("/designations", ...);
```

**After (✅ Fixed):**
```javascript
module.exports = (prisma) => {
  const router = express.Router();

  // Routes are now inside the function
  router.get("/designations", ...);
```

## Verify It's Working

### Quick Test with PowerShell:
```powershell
Invoke-WebRequest -Uri "http://localhost:4000/lookups/designations" -UseBasicParsing
```

**Expected Output:** JSON array of designations

**Wrong Output:** HTML error page

### Or Use Browser:
Just open: http://localhost:4000/lookups/designations

## After Restart, You Should See:

### In Browser:
```json
[
  {"id":1,"name":"Principal","createdAt":"...","updatedAt":"...","_count":{"staffs":0}},
  {"id":2,"name":"Vice Principal","createdAt":"...","updatedAt":"...","_count":{"staffs":0}},
  ...
]
```

### In Your App:
1. Login as Super Admin
2. Click "Lookups" tab
3. Should see 4 tabs: Designations, Departments, Standards, Sections
4. Each tab should show the seeded data
5. No more errors!

## If Still Not Working

### Check Backend Console
Look for errors when starting the server:
```
Error: Cannot find module './routes/lookups'
SyntaxError: ...
```

### Verify File Exists
```powershell
dir sklz/backend/routes/lookups.js
```

Should show the file exists.

### Check index.js
Make sure this line exists:
```javascript
app.use("/lookups", lookupsRoutes(prisma));
```

---

## ⚡ TL;DR - DO THIS NOW:

1. **Stop backend** (Ctrl+C)
2. **Restart backend** (`cd sklz/backend; npm start`)
3. **Test** (visit http://localhost:4000/lookups/designations)
4. **Should work!** ✅

---

**Status:** Fixed - Just needs backend restart!

