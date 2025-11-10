# Simple Backend Restart Guide

## The Problem
The backend server you have running is OLD CODE (before we added lookups routes).
That's why you get "Cannot GET /lookups/..." errors.

## The Solution
You MUST manually restart the backend in YOUR terminal window.

---

## Step-by-Step (EASY)

### Step 1: Find the Backend Terminal

Look for the PowerShell window that shows:
```
[SUCCESS] Backend server running on http://localhost:4000
```

### Step 2: Stop It

Click on that window and press:
```
Ctrl + C
```

You should see:
```
^C
PS D:\Projects\CursorAI\sklz\backend>
```

### Step 3: Start It Again

Type this and press Enter:
```
npm start
```

### Step 4: Verify New Code Is Running

You should NOW see these NEW messages:
```
[INFO] Registering lookups routes...        ← NEW!
[INFO] Lookups routes loaded successfully   ← NEW!
[INFO] Lookups routes registered at /lookups ← NEW!
[SUCCESS] Backend server running on http://localhost:4000
[INFO] API endpoints available:
  ...
  - GET    http://localhost:4000/lookups/designations  ← NEW!
  - GET    http://localhost:4000/lookups/departments   ← NEW!
  - GET    http://localhost:4000/lookups/standards     ← NEW!
  - GET    http://localhost:4000/lookups/sections      ← NEW!
  ...
```

✅ **If you see those, it's working!**

❌ **If you DON'T see those, you're still running old code.**

---

## Quick Test

After restart, in your browser go to:

```
http://localhost:4000/test-lookups
```

Should see:
```json
{
  "message": "Lookups routes should work!",
  "endpoints": [...]
}
```

Then test:
```
http://localhost:4000/lookups/designations
```

Should see:
```json
[
  {"id":1,"name":"Principal",...},
  {"id":2,"name":"Vice Principal",...},
  ...
]
```

NOT:
```html
<!DOCTYPE html>...Cannot GET...
```

---

## Then Refresh Browser

Press `F5` in your browser.

The JSON parsing errors will be **GONE**! ✅

---

## What I Also Fixed

**Super Admin Now Sees ALL Students:**
- Changed filtering logic to ONLY apply to staff with viewer role
- Super Admin, Admin, Editor see ALL students
- Regular staff (viewer) see only assigned classes

**Before (❌ Bug):**
```javascript
const userId = auth?.user?.userType === 'staff' ? auth?.user?.id : null;
// This filtered ALL staff, including admins!
```

**After (✅ Fixed):**
```javascript
const isRegularStaff = auth?.user?.userType === 'staff' && auth?.user?.role === 'viewer';
const userId = isRegularStaff ? auth?.user?.id : null;
// Now only regular staff (teachers) are filtered!
```

---

## Who Sees What Students

| User Type | Role | Students Visible |
|-----------|------|------------------|
| Super Admin | superadmin | **ALL students** ✅ |
| Admin | admin | **ALL students** ✅ |
| Editor | editor | **ALL students** ✅ |
| Staff | viewer | **Only assigned classes** 🔒 |
| Student | viewer | N/A |

---

## Summary

1. ✅ Fixed Super Admin seeing all students
2. ✅ Fixed filtering logic (only applies to regular staff)
3. ⚠️ **You MUST restart backend manually** (Ctrl+C, npm start)
4. ⚠️ **Look for the NEW console messages** to confirm

**After restart → All errors will be gone!** 🎉

