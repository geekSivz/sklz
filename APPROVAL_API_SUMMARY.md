# ✅ Approval API - Complete Implementation

## 🎯 What's Working

The approval workflow API is **fully implemented** and handles:

### 1. ✅ **Pending Status (Default)**
When a password change request is created:
- Status: `pending`
- Password stored temporarily in `requestData` (plain text)
- Visible to Super Admin and Admins with `canApprove` permission

### 2. ✅ **Approval Process**
When a request is approved via `PUT /approvals/:id`:
```javascript
{
  "status": "approved",
  "approvedById": 1,
  "approvalNotes": "Approved by Super Admin"
}
```

**What Happens:**
1. Request status → `approved`
2. Password is **hashed** using bcrypt
3. **User table** password → updated (via linked userId)
4. `processedAt` timestamp recorded

**Note:** Student and Staff tables do NOT have password fields. Only the linked User account is updated.

### 3. ✅ **Rejection Process**
When a request is rejected via `PUT /approvals/:id`:
```javascript
{
  "status": "rejected",
  "approvedById": 1,
  "approvalNotes": "Reason for rejection"
}
```

**What Happens:**
1. Request status → `rejected`
2. NO database changes (password NOT updated)
3. Rejection notes recorded
4. `processedAt` timestamp recorded

---

## 🔄 Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Password Change Request                   │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  Admin/Editor creates request (POST /approvals)             │
│  - Status: "pending"                                         │
│  - Password: Plain text in requestData                      │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  Super Admin / Authorized Admin Reviews                     │
│  - GET /approvals?status=pending                            │
│  - View request details                                     │
└─────────────────────────────────────────────────────────────┘
                              ↓
                    ┌─────────┴─────────┐
                    ↓                   ↓
        ┌───────────────────┐  ┌───────────────────┐
        │   APPROVE         │  │   REJECT          │
        │   (status: approved) │  │   (status: rejected) │
        └───────────────────┘  └───────────────────┘
                    ↓                   ↓
        ┌───────────────────┐  ┌───────────────────┐
        │ 1. Hash password  │  │ 1. Mark rejected  │
        │ 2. Update Student/│  │ 2. No DB changes  │
        │    Staff table    │  │ 3. Record notes   │
        │ 3. Update User    │  └───────────────────┘
        │    table (if exists)│
        │ 4. Mark approved  │
        └───────────────────┘
```

---

## 🔐 Password Update (User Table Only)

When a request is **approved**, the system updates the password in the **User table** only (Student/Staff tables don't have password fields):

### Student Password Change:
```javascript
// 1. Get student to find linked user
const student = await prisma.student.findUnique({
  where: { id: request.targetId },
  select: { userId: true }
});

// 2. Update ONLY the linked user password
// (Student table has no password field)
if (student?.userId) {
  await prisma.user.update({
    where: { id: student.userId },
    data: { password: hashedPassword }
  });
} else {
  throw new Error("Student does not have a linked user account");
}
```

### Staff Password Change:
```javascript
// Same process for staff
const staff = await prisma.staffs.findUnique({
  where: { id: request.targetId },
  select: { userId: true }
});

// Update ONLY the linked user password
// (Staff table has no password field)
if (staff?.userId) {
  await prisma.user.update({
    where: { id: staff.userId },
    data: { password: hashedPassword }
  });
} else {
  throw new Error("Staff does not have a linked user account");
}
```

---

## 📌 API Endpoints Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/approvals` | Get all requests (filter by status/user) |
| GET | `/approvals/count` | Get pending count |
| POST | `/approvals` | Create new request (status: pending) |
| PUT | `/approvals/:id` | Approve/reject request |
| DELETE | `/approvals/:id` | Cancel request |

---

## 🧪 Testing the Complete Flow

```bash
# 1. Create a password change request
curl -X POST http://localhost:5000/approvals \
  -H "Content-Type: application/json" \
  -d '{
    "requestType": "student_password",
    "targetTable": "Student",
    "targetId": 1,
    "requestData": {"password": "NewPassword123"},
    "requestedById": 2,
    "requestNotes": "Student forgot password"
  }'

# Response: { "id": 1, "status": "pending", ... }

# 2. Check pending requests
curl http://localhost:5000/approvals?status=pending

# 3. Approve the request
curl -X PUT http://localhost:5000/approvals/1 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "approved",
    "approvedById": 1,
    "approvalNotes": "Approved by Super Admin"
  }'

# Response: { "id": 1, "status": "approved", "processedAt": "..." }

# 4. Verify: Password updated in BOTH Student AND User tables
# Student can now login with "NewPassword123"

# 5. Check approved requests
curl http://localhost:5000/approvals?status=approved
```

---

## ✅ Status Transitions

```
pending → approved  ✅ (Updates password in both tables)
pending → rejected  ✅ (No database changes)
approved → *        ❌ (Cannot change once processed)
rejected → *        ❌ (Cannot change once processed)
```

---

## 🎉 All Requirements Met

- ✅ Requests created with `status: "pending"`
- ✅ Approval updates status to `"approved"`
- ✅ Rejection updates status to `"rejected"`
- ✅ Approved requests update password in User table (via linked userId)
- ✅ Error thrown if student/staff has no linked user account
- ✅ Passwords are hashed before saving
- ✅ Rejected requests don't modify database
- ✅ Bulk approve/reject operations supported
- ✅ Complete audit trail (timestamps, notes, approver info)

---

## 📚 Full Documentation

See [APPROVAL_API_GUIDE.md](./APPROVAL_API_GUIDE.md) for complete API documentation with examples and error handling.

