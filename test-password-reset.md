# Password Reset Testing Guide

## Quick Test Script

Follow these steps to verify password reset is working:

### Step 1: Create Test Student with Login Account

1. **Login as Super Admin**
   - Username: `superadmin`
   - Password: `superadmin123`

2. **Navigate to Students Tab**

3. **Add New Student**
   - Name: `Test Student`
   - Age: `15`
   - Standard: `Class 10`
   - Section: `A`
   - ✅ **Check "Create Login Account"**
   - Click **Add**

4. **Save the Credentials (Important!)**
   - A modal will show the generated credentials
   - Example:
     ```
     Username: IDTE_NT
     Password: test@2025
     ```
   - **Write these down!**

### Step 2: Test Password Reset as Student

1. **Logout** from Super Admin

2. **Login as Test Student**
   - Use the credentials from Step 1
   - Should login successfully

3. **Click "Reset Password"** (under username in top-right)

4. **Submit Reset Request**
   - New Password: `mynewpass123`
   - Confirm Password: `mynewpass123`
   - Notes: `Testing password reset feature`
   - Click **Request Approval**

5. **Verify Success Modal Appears**
   - Should show: "Password Reset Request Submitted!"
   - Click OK

6. **Logout**

### Step 3: Approve Request as Super Admin

1. **Login as Super Admin**

2. **Go to Approvals Tab**

3. **Find the Password Reset Request**
   - Should show:
     - Request Type: "Student Password"
     - Requested By: Test Student
     - Status: Pending Approval

4. **Click Approve**
   - Success modal should appear
   - Request should disappear from pending list (auto-refresh)

5. **Check Backend Console**
   - Should see: `✅ Password updated for student: Test Student (userId: X)`

### Step 4: Test New Password

1. **Logout** from Super Admin

2. **Login as Test Student with NEW Password**
   - Username: `IDTE_NT` (same as before)
   - Password: `mynewpass123` (the NEW password)
   - **Should login successfully!** ✅

3. **If it works** → Password reset is working correctly! 🎉

## Expected Results

### ✅ Success Indicators
- Request appears in Approvals tab
- Request has correct targetId (student.id, not user.id)
- Backend logs "Password updated..."
- New password works for login
- All modals (not browser alerts)
- Approvals list auto-refreshes

### ❌ Failure Indicators
- "Profile not found" error
- "Does not have linked user account" error
- New password doesn't work
- Backend shows errors
- No console log message

## Troubleshooting

### Error: "Profile not found"

**Cause:** System can't find student/staff profile

**Check:**
```javascript
// In browser console on main page:
const students = await fetch('http://localhost:4000/students').then(r => r.json());
console.log(students);

// Find your student
const myStudent = students.find(s => s.name === 'Test Student');
console.log('My Student:', myStudent);
console.log('Has userId?', myStudent?.userId);
```

**Fix:** If userId is null, the student doesn't have a login account. Create a new one with "Create Login Account" checked.

### Error: "Does not have linked user account"

**Cause:** Student/Staff exists but userId is null

**Fix:**
1. Delete the student/staff
2. Create new one
3. **Make sure** to check "Create Login Account"

### New Password Doesn't Work

**Check Backend Logs:**
- Did you see "✅ Password updated..." message?
- If yes → Password WAS updated, try clearing browser cache
- If no → Approval didn't trigger update, check console for errors

**Manual Verification:**
```javascript
// Test the API directly
const response = await fetch('http://localhost:4000/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    username: 'IDTE_NT', 
    password: 'mynewpass123' 
  })
});
const result = await response.json();
console.log(result);
```

## Logout Test

### Test From Each Tab

**Students Tab:**
1. Be on Students tab
2. Click Logout
3. Should go to /login ✅

**Staff Tab:**
1. Be on Staff tab
2. Click Logout
3. Should go to /login ✅

**Users Tab:**
1. Be on Users tab
2. Click Logout
3. Should go to /login ✅

**Approvals Tab:**
1. Be on Approvals tab
2. Click Logout
3. Should go to /login ✅

**Lookups Tab:**
1. Be on Lookups tab
2. Click Logout
3. Should go to /login ✅

### Verify Clean Logout

**After Logout:**
```javascript
// In browser console:
console.log(localStorage.getItem('user')); // Should be null
console.log(Object.keys(localStorage)); // Should be empty or minimal
```

**Try Going Back:**
- Click browser back button
- Should NOT be able to access protected pages
- Should redirect to login

## What to Look For

### Backend Console (when approving)

**Success:**
```
✅ Password updated for student: Test Student (userId: 5)
```

**Errors:**
```
Error: Student with ID 123 not found
Error: Student "Test Student" does not have a linked user account
```

### Frontend Success Modal

**After Submit:**
```
Title: "Password Reset Request Submitted!"
Message: "Your request has been sent to administrator..."
Type: Success (green checkmark)
```

**After Approve:**
```
Title: "Approved"
Message: "Request approved successfully!"
Type: Success (green checkmark)
```

### Network Tab

**Check the Request:**
```
POST http://localhost:4000/approvals

Body:
{
  "requestType": "student_password",
  "targetTable": "student",
  "targetId": 1,  ← Should be student.id
  "requestData": {"password": "newpass"},
  "requestedById": 5
}
```

## Common Mistakes

### ❌ Mistake 1: Testing Without User Account
If student/staff was created WITHOUT "Create Login Account", they cannot reset password.

**Solution:** Create new student/staff with login account enabled.

### ❌ Mistake 2: Using Wrong Credentials
After password reset, make sure to use:
- ✅ Same username
- ✅ NEW password (not old one)

### ❌ Mistake 3: Not Waiting for Approval
Password changes only after admin approves the request.

**Solution:** Login as admin and approve the request first.

## Success Criteria

### All These Should Work ✅
- [ ] Submit password reset request → Success modal appears
- [ ] Request appears in Approvals tab
- [ ] Approve request → Success modal + auto-refresh
- [ ] Backend logs "Password updated..."
- [ ] Can login with new password
- [ ] Cannot login with old password
- [ ] Logout from any tab → Goes to /login
- [ ] Cannot go back after logout
- [ ] All interactions use modals (no browser alerts)

---

**Status:** ✅ Fixed  
**Testing:** Ready  
**Action Required:** Restart backend server

