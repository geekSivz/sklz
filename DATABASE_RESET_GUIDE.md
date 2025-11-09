# Database Reset Feature Guide

This guide explains the Database Reset feature for Super Admins.

---

## 🎯 Overview

The Database Reset feature allows Super Admins to completely reset the application to a fresh state while preserving the Super Admin account. This is useful for:
- Testing the application
- Removing all test data
- Starting fresh with a clean database
- Training purposes

---

## 🔐 Security

### Who Can Access?
- **✅ Super Admin ONLY**
- ❌ Admin
- ❌ Editor  
- ❌ Viewer
- ❌ Staff
- ❌ Students

### Protection Measures:
1. **UI Restriction** - Reset button only visible to Super Admin
2. **Two-Step Confirmation** - Requires confirming twice
3. **Text Verification** - Must type "RESET" to proceed
4. **Super Admin Preservation** - Super Admin account is never deleted
5. **No Undo** - Action is irreversible

---

## 📍 How to Access

### Method 1: Settings Modal

```
1. Login as Super Admin
2. Click the Settings gear icon (⚙️)
3. Scroll to the bottom of the settings modal
4. Find the "Danger Zone" section (red background)
5. Click "Reset Database" button
```

### Location:
- **Page:** Settings Modal (only visible to Super Admin)
- **Position:** Bottom of the settings form
- **Visual:** Red warning box with trash icon

---

## 🚨 What Gets Deleted

### ✅ Deleted:
1. **All Students** - Every student record
2. **All Staff** - Every staff record
3. **All Users** - All users EXCEPT Super Admin
4. **All Approval Requests** - All pending/approved/rejected requests

### ✅ Auto-Increment IDs Reset:
- **Student IDs** - Next student will have ID 1
- **Staff IDs** - Next staff will have ID 1
- **Approval Request IDs** - Next request will have ID 1
- **User IDs** - NOT reset (super admin ID preserved)

### ✅ Reset to Default:
- **Settings** - All settings return to default values:
  - App Title: "Student Management System"
  - Slogan: "Excellence in Education"
  - Theme Color: #ffffff (white)
  - Logo: Removed
  - Show Button Labels: true
  - Enable Search: true
  - Search API Threshold: 50

### ✅ Preserved:
- **Super Admin Account** - Your account is NEVER deleted
  - Username remains
  - Password remains
  - Email remains
  - All permissions remain

---

## 🔄 Reset Process

### Step-by-Step Flow:

```
1. Click "Reset Database" button
         ↓
2. First Confirmation Dialog
   "⚠️ DANGER: Reset Database?"
   Lists what will be deleted
   [OK] or [Cancel]
         ↓
3. Type "RESET" Prompt
   Must type exactly: RESET
   Case-sensitive
   [OK] or [Cancel]
         ↓
4. Backend Processing
   - Delete approval requests
   - Delete users (except super admin)
   - Delete all students
   - Delete all staff
   - Reset settings
         ↓
5. Success Message
   Shows summary:
   - Number of records deleted
   - Super Admin username preserved
         ↓
6. Page Reload
   Application refreshes automatically
   All data is cleared
```

---

## 🧪 Testing the Feature

### Prerequisites:
1. Login as Super Admin
2. Have some test data (students, staff, users)

### Test Steps:

```bash
# 1. Create Test Data
Add 5 students
Add 3 staff
Add 2 users

# 2. Verify Data Exists
Check Students tab: 5 students
Check Staff tab: 3 staff
Check Users tab: 2 users (+ super admin)

# 3. Open Settings
Click Settings gear icon

# 4. Scroll to Bottom
See "Danger Zone" section

# 5. Click "Reset Database"

# 6. First Confirmation
Click [OK]

# 7. Type "RESET"
Enter exactly: RESET
Click [OK]

# 8. Wait for Success Message
See summary of deleted records

# 9. Page Reloads Automatically

# 10. Verify Reset
✅ Students tab: Empty
✅ Staff tab: Empty  
✅ Users tab: Only super admin
✅ Approvals: Empty
✅ Settings: Back to default
✅ You're still logged in as super admin
```

---

## 💻 API Endpoint

### Endpoint:
```
POST http://localhost:4000/reset
```

### Request:
```json
{
  "confirmReset": true
}
```

### Response (Success):
```json
{
  "success": true,
  "message": "Database reset successfully",
  "summary": {
    "deletedApprovals": 2,
    "deletedUsers": 3,
    "deletedStudents": 5,
    "deletedStaffs": 3,
    "settingsReset": true,
    "superAdminPreserved": true,
    "superAdminUsername": "superadmin"
  }
}
```

### Response (Error):
```json
{
  "error": "Super admin not found. Cannot reset database."
}
```

---

## 🎨 UI Design

### Danger Zone Section:

```
╔════════════════════════════════════════════╗
║  ⚠️ Danger Zone                           ║
║                                            ║
║  This will permanently delete all          ║
║  students, staff, users (except super      ║
║  admin), and approval requests. This       ║
║  action cannot be undone!                  ║
╠════════════════════════════════════════════╣
║  [🗑️ Reset Database]  (Red Button)        ║
╚════════════════════════════════════════════╝
```

**Styling:**
- Background: Red (bg-red-50)
- Border: Red (border-red-200)
- Icon: Warning triangle (⚠️)
- Button: Red background with white text
- Hover: Darker red (bg-red-700)

---

## 🔒 Database Operations

### Order of Deletion (Foreign Key Safe):

```sql
-- 1. Delete approval requests (no foreign key dependencies)
DELETE FROM ApprovalRequest;

-- 2. Delete users except super admin
DELETE FROM User WHERE role != 'superadmin';

-- 3. Delete all students (linked users already deleted)
DELETE FROM Student;

-- 4. Delete all staff (linked users already deleted)
DELETE FROM Staffs;

-- 5. Reset auto-increment counters (IDs start from 1 again)
DELETE FROM sqlite_sequence WHERE name='ApprovalRequest';
DELETE FROM sqlite_sequence WHERE name='Student';
DELETE FROM sqlite_sequence WHERE name='Staffs';
-- Note: User table sequence NOT reset (super admin ID preserved)

-- 6. Reset settings to default
UPDATE Settings SET
  appTitle = 'Student Management System',
  slogan = 'Excellence in Education',
  themeColor = '#ffffff',
  logoUrl = NULL,
  showButtonLabels = true,
  enableSearch = true,
  searchApiThreshold = 50;
```

---

## ⚠️ Important Notes

### 1. **No Undo**
Once the reset is executed, there is NO way to recover the deleted data. The action is permanent.

### 2. **Backup Recommendation**
If you have important data, **back up the database** before resetting:
```bash
# From backend directory
cp prisma/dev.db prisma/dev.db.backup
```

### 3. **Session Persistence**
After reset:
- ✅ You remain logged in
- ✅ Your session is preserved
- ✅ Page reloads automatically

### 4. **Settings Reset**
All visual customizations (logo, theme color, school name) will be lost and reset to defaults.

### 5. **User Links**
Student and staff user accounts are deleted along with the main records. No orphaned user accounts remain.

---

## 🚫 Common Errors

### Error 1: Super Admin Not Found
```json
{
  "error": "Super admin not found. Cannot reset database."
}
```

**Cause:** No super admin exists in the database  
**Solution:** Re-run the seed script to create a super admin

### Error 2: Confirmation Required
```json
{
  "error": "Confirmation required"
}
```

**Cause:** `confirmReset` not set to `true` in request  
**Solution:** This shouldn't happen via UI, only via direct API call

---

## 📝 Code Files

### Backend:
- **Route:** `sklz/backend/routes/reset.js`
- **Registration:** `sklz/backend/index.js`

### Frontend:
- **UI:** `sklz/frontend/src/components/Settings/SettingsModal.jsx`
- **Logic:** `sklz/frontend/src/hooks/useSettings.js`
- **Constants:** `sklz/frontend/src/components/Settings/constants.js`
- **Main Page:** `sklz/frontend/src/app/page.jsx`

---

## 🧪 Manual Testing Checklist

- [ ] Only Super Admin can see the reset button
- [ ] Admin cannot see the reset button
- [ ] First confirmation dialog appears
- [ ] Second confirmation requires typing "RESET"
- [ ] Typing wrong text cancels the operation
- [ ] Success message shows correct counts
- [ ] Page reloads automatically after reset
- [ ] All students are deleted
- [ ] All staff are deleted
- [ ] All users (except super admin) are deleted
- [ ] All approval requests are deleted
- [ ] Settings are reset to default
- [ ] Super admin account is preserved
- [ ] Super admin remains logged in
- [ ] Can add new data after reset

---

## 🎯 Use Cases

### 1. **Demo/Training Environment**
Reset after each demo to start fresh with clean data.

### 2. **Development Testing**
Clear test data before production deployment.

### 3. **Semester/Year Reset**
Start a new academic year with a clean slate.

### 4. **Mistake Recovery**
Remove incorrectly imported data.

---

## ⚡ Quick Reference

| Action | Super Admin | Admin | Other Roles |
|--------|------------|-------|-------------|
| See Reset Button | ✅ Yes | ❌ No | ❌ No |
| Execute Reset | ✅ Yes | ❌ No | ❌ No |
| Preserved After Reset | ✅ Yes | ❌ Deleted | ❌ Deleted |

---

## 📚 Related Documentation

- [AUTHENTICATION_GUIDE.md](./AUTHENTICATION_GUIDE.md) - Authentication system
- [SUPERADMIN_SETUP.md](./SUPERADMIN_SETUP.md) - Super Admin role setup
- [ROUTE_PROTECTION_GUIDE.md](./ROUTE_PROTECTION_GUIDE.md) - Route protection

---

**⚠️ USE WITH CAUTION - THIS ACTION IS IRREVERSIBLE!**

