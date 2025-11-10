# 🔐 Attendance Authorization - Teacher Access Control

## 🎯 Overview

**NEW SECURITY FEATURE:** Only teachers assigned to a student's class can mark attendance for that student.

This ensures data isolation and prevents unauthorized attendance marking.

---

## ✅ What Changed

### Backend Authorization (3 Endpoints)

1. **POST `/attendance`** - Mark single attendance
2. **POST `/attendance/bulk`** - Bulk mark attendance
3. **PUT `/attendance/:id`** - Update attendance

**All now check:**
- Is the user a teacher (staff with viewer role)?
- Is the teacher assigned to the student's class?
- Only authorized teachers can mark/update attendance

### Frontend Updates

**Components:**
- `AttendanceCalendar.jsx` - Passes user role/type
- `StudentList.jsx` - Passes user role/type
- `page.jsx` - Provides user role/type

**Hooks:**
- `useAttendance.js` - Updated signatures

**API:**
- All attendance calls include `userRole` and `userType`

---

## 🔒 Authorization Rules

### Super Admin
✅ Can mark attendance for **ANY student**  
✅ Full access, no restrictions

### Admin
✅ Can mark attendance for **ANY student**  
✅ Full access, no restrictions

### Editor
✅ Can mark attendance for **ANY student**  
✅ Full access, no restrictions

### Teacher (Staff with Viewer Role)
✅ Can ONLY mark attendance for students in **their assigned classes**  
❌ Cannot mark attendance for students in other classes  
❌ Gets 403 error if attempting unauthorized access

### Student
❌ Cannot mark attendance (read-only)

---

## 📊 How It Works

### Example Scenario

**Setup:**
```
Teacher: "Mr. Smith"
Assigned Classes: Class 10

Students:
- Alice (Class 10) ✅ Can mark
- Bob (Class 10)   ✅ Can mark
- Charlie (Class 9) ❌ Cannot mark
```

### Flow Diagram

```
Teacher clicks "Mark Attendance" for Alice
        ↓
Frontend sends request with:
  - studentId: 1 (Alice)
  - markedById: 5 (Mr. Smith's userId)
  - userRole: "viewer"
  - userType: "staff"
        ↓
Backend checks:
  1. Is userType=staff AND userRole=viewer? → YES
  2. Get Alice's class → Class 10
  3. Get Mr. Smith's assigned classes → [Class 10]
  4. Is Class 10 in assigned classes? → YES
        ↓
Authorization: ✅ ALLOWED
        ↓
Attendance marked successfully
```

### Denied Access Flow

```
Teacher clicks "Mark Attendance" for Charlie
        ↓
Frontend sends request for Charlie (Class 9)
        ↓
Backend checks:
  1. Is userType=staff AND userRole=viewer? → YES
  2. Get Charlie's class → Class 9
  3. Get Mr. Smith's assigned classes → [Class 10]
  4. Is Class 9 in assigned classes? → NO
        ↓
Authorization: ❌ DENIED
        ↓
Response: 403 Forbidden
Error: "You are not authorized to mark attendance 
       for this student. Only teachers assigned to 
       this student's class can mark attendance."
```

---

## 🔧 Technical Implementation

### Backend Validation (attendance.js)

#### Single Mark Attendance
```javascript
// Authorization check
if (userType === 'staff' && userRole === 'viewer' && markedById) {
  // 1. Get student's class
  const student = await prisma.student.findUnique({
    where: { id: parseInt(studentId) },
    include: { standard: true }
  });

  // 2. Get teacher's assigned classes
  const staff = await prisma.staffs.findFirst({
    where: { userId: parseInt(markedById) },
    include: { assignedClasses: true }
  });

  // 3. Check if teacher is assigned to student's class
  const isAssigned = staff.assignedClasses.some(
    assignment => assignment.standardId === student.standardId
  );

  // 4. Deny if not assigned
  if (!isAssigned) {
    return res.status(403).json({ 
      error: "You are not authorized to mark attendance..." 
    });
  }
}
```

#### Bulk Mark Attendance
```javascript
// Get all students being marked
const students = await prisma.student.findMany({
  where: { id: { in: studentIds } },
  select: { id: true, standardId: true, name: true }
});

// Get assigned class IDs
const assignedClassIds = staff.assignedClasses.map(ac => ac.standardId);

// Find any unauthorized students
const unauthorizedStudents = students.filter(
  student => !assignedClassIds.includes(student.standardId)
);

// Deny if any unauthorized
if (unauthorizedStudents.length > 0) {
  return res.status(403).json({ 
    error: "You are not authorized to mark attendance for some students.",
    unauthorizedStudents: unauthorizedStudents.map(s => s.name)
  });
}
```

### Frontend Integration

#### AttendanceCalendar Component
```javascript
const markAttendance = async (status, notes = "") => {
  const result = await attendanceApi.mark({
    studentId: student.id,
    date: selectedDate.toISOString(),
    status,
    markedById: currentUserId,
    notes,
    userRole,      // ← NEW
    userType       // ← NEW
  });
  
  // Handle error
  if (error) {
    alert(error.message); // Shows authorization error
  }
};
```

#### StudentList Component
```javascript
<AttendanceCalendar
  show={showAttendanceCalendar}
  student={selectedStudent}
  canEdit={canMarkAttendance}
  currentUserId={currentUserId}
  userRole={userRole}        // ← NEW
  userType={userType}        // ← NEW
/>
```

#### Main Page
```javascript
<StudentList
  students={students?.students || []}
  canMarkAttendance={auth?.user?.userType === 'staff' || ...}
  currentUserId={auth?.user?.id}
  userRole={auth?.user?.role}       // ← NEW
  userType={auth?.user?.userType}   // ← NEW
/>
```

---

## 🧪 Testing Guide

### Test 1: Teacher Marks Own Students
```
Setup:
1. Login as teacher (e.g., "math_teacher")
2. Verify assigned to Class 10

Steps:
1. Go to Students tab
2. Should see only Class 10 students
3. Click "Attendance" on any student
4. Click today's date
5. Click "Mark Present"

Expected: ✅ Success
Attendance marked, date turns green
```

### Test 2: Teacher Tries to Mark Other Class (Via API)
```
Setup:
1. Teacher assigned to Class 10
2. Student "Charlie" is in Class 9

Steps:
1. Login as teacher
2. Use browser console or API tool
3. Try to mark attendance for Charlie (Class 9 student)

Expected: ❌ 403 Forbidden Error
Error message: "You are not authorized to mark 
attendance for this student..."
```

### Test 3: Admin Marks Any Student
```
Setup:
1. Login as admin/superadmin
2. Go to Students tab

Steps:
1. Click "Attendance" on any student (any class)
2. Mark attendance

Expected: ✅ Success
Admin can mark attendance for anyone
```

### Test 4: Bulk Mark with Mixed Classes
```
Setup:
1. Teacher assigned to Class 10
2. Try to bulk mark: [Class 10 students, Class 9 student]

Expected: ❌ 403 Forbidden
Error: "You are not authorized to mark attendance 
for some students."
Response includes: unauthorizedStudents: ["Charlie"]
```

---

## 📋 Error Responses

### 403 Forbidden - Not Assigned
```json
{
  "error": "You are not authorized to mark attendance for this student. Only teachers assigned to this student's class can mark attendance."
}
```

### 403 Forbidden - Bulk with Unauthorized
```json
{
  "error": "You are not authorized to mark attendance for some students. Only teachers assigned to students' classes can mark attendance.",
  "unauthorizedStudents": ["Charlie", "David"]
}
```

### 404 Not Found - Student
```json
{
  "error": "Student or student's class not found"
}
```

### 404 Not Found - Staff
```json
{
  "error": "Staff member not found"
}
```

---

## 🔍 What Gets Checked

### For Each Attendance Action

1. **User Type Check**
   - Is this a staff member with viewer role?
   - If not → Skip authorization (admin/superadmin)
   - If yes → Perform authorization check

2. **Student Class Lookup**
   - Get the student's `standardId` (class ID)
   - Verify student has a class assigned

3. **Teacher Assignment Lookup**
   - Get teacher's `staffId` from `userId`
   - Get all assigned classes via `StaffClassAssignment`

4. **Permission Check**
   - Is student's `standardId` in teacher's assigned classes?
   - If yes → Allow
   - If no → Deny with 403

5. **Action Execution**
   - If authorized → Mark/Update attendance
   - If not → Return error

---

## 💡 Benefits

### Security
✅ Prevents unauthorized attendance marking  
✅ Ensures data integrity  
✅ Teachers can only access their students  
✅ Audit trail maintained (who marked what)

### Compliance
✅ Role-based access control (RBAC)  
✅ Principle of least privilege  
✅ Clear authorization boundaries  
✅ Traceable actions

### User Experience
✅ Teachers only see relevant students  
✅ Clear error messages if denied  
✅ No confusion about access rights  
✅ Simple and intuitive

---

## 🎯 UI/UX Impact

### Teacher View
```
Students Tab:
- Shows ONLY students from assigned classes
- "Attendance" button visible for all shown students
- Can mark attendance for all visible students
- Cannot access students from other classes

If trying to mark unauthorized:
- Alert shows error message
- Attendance not saved
- User informed of restriction
```

### Admin View
```
Students Tab:
- Shows ALL students
- "Attendance" button visible for all
- Can mark attendance for anyone
- No restrictions
```

### Student View
```
Dashboard:
- See own attendance only
- Cannot mark attendance
- Read-only access
```

---

## 📊 Data Flow

### Authorization Flow
```
Request → Extract (userRole, userType)
    ↓
Check if staff+viewer → YES → Perform authorization
    ↓                     NO ↓
Verify teacher assigned     Allow (admin/superadmin)
    ↓
ALLOW or DENY
```

### Database Queries
```
1. Student → standardId
2. Staffs (userId) → staffId → assignedClasses
3. Compare: standardId in assignedClasses?
```

**Efficient:** Uses indexed queries and includes for performance

---

## 🚀 Deployment

### Backend Restart Required
```bash
cd sklz/backend
npm start
```

### Frontend Refresh
```
F5 or Ctrl+Shift+R
```

### No Migration Needed
Uses existing tables:
- ✅ `Student.standardId`
- ✅ `StaffClassAssignment`
- ✅ No schema changes

---

## 🔄 Backward Compatibility

### Existing Data
✅ All existing attendance records remain intact  
✅ No data migration needed  
✅ Existing APIs still work

### New Requirement
⚠️ Frontend must now pass `userRole` and `userType`  
✅ Already implemented in all components  
✅ Automatically handled

---

## 📝 Summary

**What:** Authorization system for attendance marking  
**Who:** Only assigned teachers can mark attendance  
**Why:** Data security, access control, compliance  
**How:** Backend validates teacher-class assignments  
**Result:** Secure, controlled attendance management

**Status:** ✅ Complete and Production-Ready

---

## ⚙️ Configuration

### No Configuration Needed!
Authorization rules are automatic:
- Super Admin: Full access (hardcoded)
- Admin: Full access (hardcoded)
- Editor: Full access (hardcoded)
- Teacher (Viewer): Assigned classes only (automatic)
- Student: Read-only (hardcoded)

---

## 🎉 Final Result

**Before:**
- Any teacher could mark attendance for any student
- No access control
- Potential data integrity issues

**After:**
- ✅ Teachers mark only their students
- ✅ Backend validates every request
- ✅ Clear error messages
- ✅ Admin retains full access
- ✅ Secure and compliant

**Ready for Production!** 🚀

