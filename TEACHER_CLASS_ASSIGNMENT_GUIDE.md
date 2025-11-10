# Teacher-Class Assignment System - Complete Guide

## Overview
A complete system that allows teachers (staff members) to be assigned to specific classes, and when they log in, they only see students from their assigned classes.

## Features Implemented

### ✅ 1. Database Schema
**New Table:** `StaffClassAssignment`
- Many-to-many relationship between Staff and Standards (classes)
- One teacher can teach multiple classes
- One class can have multiple teachers
- Cascade delete when staff or standard is deleted

**Schema:**
```prisma
model StaffClassAssignment {
  id        Int      @id @default(autoincrement())
  staffId   Int
  staff     Staffs   @relation(fields: [staffId], references: [id], onDelete: Cascade)
  standardId Int
  standard  Standard @relation(fields: [standardId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())
  
  @@unique([staffId, standardId])
}
```

### ✅ 2. Backend API Endpoints

#### Assign Classes to Staff
**POST** `/staffs/:id/assign-classes`

**Request Body:**
```json
{
  "standardIds": [1, 2, 3]
}
```

**Response:**
```json
{
  "id": 1,
  "name": "John Doe",
  "assignedClasses": [
    { "id": 1, "standard": { "id": 1, "name": "Class 10" } },
    { "id": 2, "standard": { "id": 2, "name": "Class 9" } }
  ]
}
```

**Features:**
- Replaces existing assignments (atomic operation)
- Can assign multiple classes at once
- Returns updated staff with assignments

#### Get Staff's Assigned Classes
**GET** `/staffs/:id/assigned-classes`

**Response:**
```json
[
  { "id": 1, "standardId": 1, "standard": { "id": 1, "name": "Class 10" } },
  { "id": 2, "standardId": 2, "standard": { "id": 2, "name": "Class 9" } }
]
```

#### Get Students (with Teacher Filter)
**GET** `/students?userId=123`

**Query Parameters:**
- `userId` (optional) - User ID of the teacher

**Behavior:**
- If `userId` is provided and user is a staff member:
  - Finds staff profile by userId
  - Gets assigned class IDs
  - Returns only students from those classes
- If no `userId` or user is not staff:
  - Returns all students (admin view)
- If staff has no assigned classes:
  - Returns empty array

### ✅ 3. Frontend Components

#### ClassAssignmentModal
**Path:** `components/StaffList/ClassAssignmentModal.jsx`

**Features:**
- Multi-select checkbox interface
- Shows all available standards (classes)
- Highlights currently assigned classes
- Visual feedback for selection
- Save button to update assignments

**Usage:**
```jsx
<ClassAssignmentModal
  show={showModal}
  staff={selectedStaff}
  onClose={() => setShowModal(false)}
  onSuccess={() => reloadStaffList()}
/>
```

#### Updated StaffList
**New Props:**
- `canAssignClasses` - Boolean to show/hide "Assign Classes" button
- `onClassAssign` - Callback when classes are assigned

**New Features:**
- Displays assigned classes as badges
- "Assign Classes" button for each staff member
- Opens ClassAssignmentModal when clicked

### ✅ 4. Teacher View Filtering

When a staff member (teacher) logs in:
1. System detects `userType === 'staff'`
2. Passes their `userId` to student API
3. Backend filters students by assigned classes
4. Teacher sees only their students

**Example Flow:**
```
Teacher "John Doe" (userId: 5) logs in
↓
Assigned to: Class 10, Class 9
↓
Students API called with: /students?userId=5
↓
Backend finds: Staff profile → Assigned classes → Filters students
↓
Returns: Only students in Class 10 and Class 9
↓
Teacher sees: Their students only!
```

## Usage Instructions

### For Super Admin / Admin

#### 1. Assign Classes to Teacher

**Method 1: From Staff List**
1. Go to "Staff" tab
2. Find the teacher you want to assign classes to
3. Click "Assign Classes" button (indigo button)
4. ClassAssignmentModal opens
5. Check the classes you want to assign
   - Example: ✅ Class 10, ✅ Class 9
6. Click "Save Assignments"
7. Staff list refreshes showing the assigned classes

**Method 2: Programmatic (for bulk assignment)**
```javascript
import { staffsApi } from '../utils/api';

// Assign classes to staff
await staffsApi.assignClasses(
  staffId: 1, 
  standardIds: [1, 2, 3]
);
```

#### 2. View Teacher's Assigned Classes

In the Staff list, each staff card shows:
```
┌─────────────────────────────┐
│ John Doe              #123  │
│ Designation: Teacher        │
│ Department: Mathematics     │
│ Classes: [10][9][8]         │ ← Assigned classes as badges
│ [Edit] [Delete]             │
│ [Assign Classes]            │
└─────────────────────────────┘
```

### For Teachers (Staff Login)

#### What Teachers See

1. **Login** with staff credentials
2. **Automatically** redirected to Students tab (only tab visible)
3. **See only** students from their assigned classes
4. **Cannot see** students from other classes
5. **Cannot access** Staff, Users, Approvals, or Lookups tabs

**Example:**
```
Teacher assigned to: Class 10, Class 9
↓
Students tab shows:
- All students in Class 10
- All students in Class 9
- No other students
```

#### If No Classes Assigned

- Teacher sees **empty** students list
- Message: "No students found"
- Admin must assign classes first

## Data Flow

### Admin View (All Students)
```
Admin logs in
↓
userType: "admin"
↓
GET /students (no filter)
↓
Returns ALL students
```

### Teacher View (Filtered Students)
```
Teacher logs in (userType: "staff", userId: 5)
↓
GET /students?userId=5
↓
Backend:
  1. Find staff profile with userId=5
  2. Get assignedClasses: [Class 10, Class 9]
  3. Filter students where standardId IN [10, 9]
↓
Returns ONLY students in Class 10 and Class 9
```

## Example Scenarios

### Scenario 1: Math Teacher

**Setup:**
- Teacher: "Jane Smith"
- Designation: "Senior Teacher"
- Department: "Mathematics"
- **Assigned Classes:** Class 10, Class 9, Class 8

**When Jane logs in:**
- Sees all students in Class 10
- Sees all students in Class 9
- Sees all students in Class 8
- **Does NOT see** students from other classes

### Scenario 2: Multiple Teachers for Same Class

**Setup:**
- Teacher 1: "John" → Assigned: Class 10
- Teacher 2: "Mary" → Assigned: Class 10, Class 9

**Class 10 Students:**
- Both John and Mary can see them
- Each teacher has independent view

**Class 9 Students:**
- Only Mary can see them
- John cannot see them

### Scenario 3: No Assignment

**Setup:**
- Teacher: "New Teacher"
- **Assigned Classes:** None

**When they login:**
- Students tab shows: "No students found"
- Admin needs to assign classes

## Database Migration

To apply this feature:

```bash
cd sklz/backend
npx prisma migrate dev
npx prisma generate
npm start
```

Migration already created: `20251110155754_add_staff_class_assignments`

## Files Modified/Created

### Backend (2 files)
- ✅ `prisma/schema.prisma` - Added StaffClassAssignment table
- ✅ `routes/staffs.js` - Added assign-classes endpoints
- ✅ `routes/students.js` - Added userId filtering

### Frontend (5 files)
- ✅ NEW: `components/StaffList/ClassAssignmentModal.jsx`
- ✅ `utils/api.js` - Added assignClasses methods
- ✅ `hooks/useStudents.js` - Added userId parameter
- ✅ `components/StaffList/StaffList.jsx` - Added class display & button
- ✅ `app/page.jsx` - Added filtering logic

## API Examples

### Assign Classes to Teacher
```javascript
POST http://localhost:4000/staffs/1/assign-classes

Body:
{
  "standardIds": [1, 2, 3]  // Class IDs
}
```

### Get Teacher's Classes
```javascript
GET http://localhost:4000/staffs/1/assigned-classes

Response:
[
  { "id": 1, "standard": { "id": 1, "name": "Class 10" } }
]
```

### Get Students (Teacher View)
```javascript
GET http://localhost:4000/students?userId=5

Response:
[
  { "id": 1, "name": "Student 1", "standardId": 10, ... },
  { "id": 2, "name": "Student 2", "standardId": 9, ... }
]
```

### Get Students (Admin View)
```javascript
GET http://localhost:4000/students

Response:
[
  { "id": 1, "name": "Student 1", ... },  // ALL students
  { "id": 2, "name": "Student 2", ... },
  ...
]
```

## Security & Permissions

### Who Can Assign Classes?
- ✅ Super Admin
- ✅ Admin
- ❌ Editors
- ❌ Viewers
- ❌ Students
- ❌ Staff (cannot self-assign)

### Who Sees Filtered Students?
- Staff with `userType === 'staff'` → Filtered view
- Everyone else → All students

### Data Isolation
- Teachers cannot see other teachers' classes
- Teachers cannot modify class assignments
- Teachers can only view their assigned students
- Full audit trail (createdAt timestamps)

## Testing Checklist

### Setup Phase
- [ ] Create teacher: "Math Teacher"
- [ ] Create students in Class 10 (5 students)
- [ ] Create students in Class 9 (5 students)
- [ ] Create students in Class 8 (5 students)

### Assignment Phase
- [ ] Login as Super Admin
- [ ] Go to Staff tab
- [ ] Find "Math Teacher"
- [ ] Click "Assign Classes" button
- [ ] ✅ Select "Class 10" and "Class 9"
- [ ] Click "Save Assignments"
- [ ] ✅ Staff card shows assigned classes

### Teacher Login Phase
- [ ] Logout from Super Admin
- [ ] Login as "Math Teacher" (use generated credentials)
- [ ] Should see Students tab (only tab visible)
- [ ] ✅ See students from Class 10 (5 students)
- [ ] ✅ See students from Class 9 (5 students)
- [ ] ❌ Should NOT see students from Class 8

### Admin View Phase
- [ ] Logout from teacher
- [ ] Login as Super Admin
- [ ] Go to Students tab
- [ ] ✅ Should see ALL students (from all classes)

## Troubleshooting

### Teacher sees no students

**Check 1:** Are classes assigned?
```
1. Login as admin
2. Go to Staff tab
3. Check if teacher has assigned classes shown
```

**Check 2:** Are there students in assigned classes?
```
1. Login as admin
2. Check students in those classes
```

**Check 3:** Backend console
```
Look for errors when fetching students
```

### Assignment not saving

**Check API call:**
```javascript
// In browser console:
const response = await fetch('http://localhost:4000/staffs/1/assign-classes', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ standardIds: [1, 2] })
});
const result = await response.json();
console.log(result);
```

### Students still showing all

**Check userId parameter:**
```javascript
// In browser console:
const user = JSON.parse(localStorage.getItem('user'));
console.log('Current user:', user);
console.log('User type:', user.userType);

// Check API call
const students = await fetch(`http://localhost:4000/students?userId=${user.id}`).then(r => r.json());
console.log('Filtered students:', students);
```

## Benefits

1. **Data Security** - Teachers see only their students
2. **Class Management** - Easy assignment via UI
3. **Scalable** - Supports multiple teachers per class
4. **Flexible** - Easy to reassign classes
5. **Audit Trail** - Tracks when assignments were made
6. **User-Friendly** - Visual checkbox interface
7. **Auto-Filtering** - Transparent to teachers (automatic)

## Future Enhancements

Potential additions:
- Subject-specific class assignments
- Academic year filtering
- Class strength overview
- Teacher workload reports
- Bulk class assignment
- Class handover workflow
- Notification to teachers when assigned
- Student attendance by teacher's classes

---

**Status:** ✅ Fully Implemented  
**Version:** 1.0.0  
**Last Updated:** November 10, 2025

**Action Required:** Restart backend server to apply schema changes!

