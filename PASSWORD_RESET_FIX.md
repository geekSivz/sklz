# Password Reset & Logout Fix - Complete Guide

## Issues Fixed

### ✅ Issue 1: Password Reset Not Updating User Table

**Root Cause:** The password reset request was using `user.id` as `targetId` instead of the `student.id` or `staff.id`.

**How It Should Work:**
1. Student/Staff submits password reset request
2. System finds their profile ID (student.id or staff.id)
3. Creates approval request with correct profile ID
4. When approved, system:
   - Finds student/staff by profile ID
   - Gets their linked userId
   - Updates password in User table

**What Was Fixed:**
```javascript
// BEFORE (❌ Wrong)
targetId: auth?.user?.id  // This was user.id

// AFTER (✅ Correct)
targetId: studentProfile?.id  // This is student.id or staff.id
```

**Backend Improvements:**
- Added better error messages
- Added console logging for successful password updates
- Added validation for missing profiles
- Added check for linked user accounts

### ✅ Issue 2: Logout Not Redirecting to Login Page

**Root Cause:** Next.js `router.replace()` sometimes doesn't work reliably in all contexts.

**What Was Fixed:**
```javascript
// BEFORE (❌ Unreliable)
router.replace("/login");

// AFTER (✅ Reliable)
localStorage.clear();
window.location.href = "/login";
```

**Improvements:**
- Clears ALL localStorage data
- Uses `window.location.href` for guaranteed redirect
- No dependency on Next.js router
- Works from any page/component

## Files Modified

### Frontend
- ✅ `app/page.jsx` - Fixed password reset targetId logic
- ✅ `hooks/useAuth.js` - Fixed logout redirect

### Backend
- ✅ `routes/approvals.js` - Better error handling & logging

## How Password Reset Works Now

### Step-by-Step Flow

**1. User Initiates Reset:**
```
Student/Staff → Clicks "Reset Password" → Enters new password
```

**2. System Finds Profile:**
```javascript
// Fetch all students/staff
const students = await fetch('/students');
// Find the one with matching userId
const profile = students.find(s => s.userId === currentUser.id);
// Get profile.id (NOT user.id)
```

**3. Create Approval Request:**
```javascript
{
  requestType: "student_password",  // or "staff_password"
  targetTable: "student",            // or "staffs"
  targetId: profile.id,              // ✅ Student/Staff ID
  requestData: { password: "new123" },
  requestedById: user.id
}
```

**4. Admin Approves:**
```
Backend receives approval → Finds student/staff by targetId → 
Gets userId → Updates User.password → Done!
```

**5. Backend Logs:**
```
✅ Password updated for student: John Doe (userId: 5)
```

## Testing Instructions

### Test Password Reset

**1. Create Test Student with Login Account:**
```
1. Login as Super Admin
2. Go to Students tab
3. Add student: Name="Test Student", Age=15, Standard=Class 1, Section=A
4. ✅ Check "Create Login Account"
5. Save and note the username/password
6. Logout
```

**2. Login as Student:**
```
1. Login with student credentials
2. Click "Reset Password" link
3. Enter new password: "newpass123"
4. Add notes: "Testing password reset"
5. Submit request
6. Should see success modal
7. Logout
```

**3. Approve as Super Admin:**
```
1. Login as superadmin
2. Go to Approvals tab
3. Find the password reset request
4. Click Approve
5. Check backend console - should see:
   "✅ Password updated for student: Test Student (userId: X)"
```

**4. Test New Password:**
```
1. Logout from Super Admin
2. Login with student username and NEW password
3. Should work! ✅
```

### Test Logout Redirect

**From Any Page:**
```
1. Be on any tab (Students, Staff, Users, Approvals, Lookups)
2. Click Logout button
3. Should IMMEDIATELY redirect to /login
4. No intermediate pages
5. Cannot go back to protected pages
```

## Debugging

### If Password Reset Still Fails

**Check Backend Console:**
```
Look for error messages when approving:
- "Student with ID X not found" → Profile doesn't exist
- "Student does not have a linked user account" → userId is null
- "✅ Password updated..." → Success!
```

**Check Request Data:**
```javascript
// In Approvals tab, check the request shows:
{
  requestType: "student_password",
  targetId: 123,  // Should be student.id NOT user.id
  requestData: {"password": "..."}
}
```

**Check Database:**
```sql
-- Check if student has userId linked
SELECT id, name, userId FROM Student WHERE id = 123;

-- Check if user exists
SELECT id, username FROM User WHERE id = (userId from above);
```

### If Logout Redirect Still Fails

**Check Browser Console:**
```
- Look for JavaScript errors
- Check if localStorage is being cleared
- Verify redirect is being called
```

**Force Clear:**
```javascript
// In browser console:
localStorage.clear();
window.location.href = '/login';
```

## Common Issues & Solutions

### Issue: "Profile not found"
**Cause:** Student/Staff doesn't exist or userId mismatch  
**Solution:** 
- Verify student/staff exists
- Check userId is correctly linked
- Recreate student/staff with user account

### Issue: "Does not have linked user account"
**Cause:** Student/Staff created without login account  
**Solution:** 
- Only students/staff WITH login accounts can reset password
- Create new student/staff with "Create Login Account" checked

### Issue: Logout loops back
**Cause:** Old cached data in localStorage  
**Solution:** 
- Clear browser cache
- Clear localStorage manually
- Use incognito mode for testing

## Verification Checklist

### Password Reset ✅
- [ ] Student can submit password reset request
- [ ] Staff can submit password reset request
- [ ] Request shows correct targetId (student/staff ID)
- [ ] Super Admin can approve request
- [ ] Backend logs "Password updated..."
- [ ] New password works for login
- [ ] Success modal appears (no browser alert)

### Logout ✅
- [ ] Logout from home page → Goes to /login
- [ ] Logout from students tab → Goes to /login
- [ ] Logout from staff tab → Goes to /login
- [ ] Logout from users tab → Goes to /login
- [ ] Logout from approvals tab → Goes to /login
- [ ] Logout from lookups tab → Goes to /login
- [ ] Cannot navigate back to protected pages
- [ ] localStorage is completely cleared

## Error Messages Improved

### Before ❌
```
"Student does not have a linked user account"
```

### After ✅
```
"Student 'John Doe' does not have a linked user account"
```

Includes the student/staff name for easier debugging!

---

**Status:** ✅ Both Issues Fixed  
**Ready for Testing:** Yes  
**Action Required:** Restart backend server to apply changes

