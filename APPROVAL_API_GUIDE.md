# Approval API Guide

This guide explains the Approval Workflow API endpoints and their usage.

## 📋 Overview

The Approval API handles password change requests for students and staff that require approval from Super Admin or authorized Admins before being applied to the database.

---

## 🔗 API Endpoints

### Base URL
```
http://localhost:5000/approvals
```

---

## 📌 1. GET All Approval Requests

**Endpoint:** `GET /approvals`

**Description:** Fetches all approval requests with optional filtering.

**Query Parameters:**
- `status` (optional): Filter by status - `pending`, `approved`, or `rejected`
- `userId` (optional): Filter by requesting user ID

**Response:**
```json
[
  {
    "id": 1,
    "requestType": "student_password",
    "targetTable": "Student",
    "targetId": 5,
    "requestData": "{\"password\":\"NewPass123\"}",
    "status": "pending",
    "requestedById": 3,
    "requestedBy": {
      "id": 3,
      "username": "admin01",
      "fullName": "Admin User",
      "role": "admin"
    },
    "approvedById": null,
    "approvedBy": null,
    "requestNotes": "Student forgot password",
    "approvalNotes": null,
    "createdAt": "2025-11-09T10:00:00.000Z",
    "processedAt": null
  }
]
```

**Example:**
```bash
# Get all pending requests
curl http://localhost:5000/approvals?status=pending

# Get all requests by user ID 3
curl http://localhost:5000/approvals?userId=3
```

---

## 📌 2. GET Pending Count

**Endpoint:** `GET /approvals/count`

**Description:** Returns the count of pending approval requests.

**Response:**
```json
{
  "count": 5
}
```

**Example:**
```bash
curl http://localhost:5000/approvals/count
```

---

## 📌 3. POST Create Approval Request

**Endpoint:** `POST /approvals`

**Description:** Creates a new approval request for password changes.

**Request Body:**
```json
{
  "requestType": "student_password",
  "targetTable": "Student",
  "targetId": 5,
  "requestData": {
    "password": "NewPassword123"
  },
  "requestedById": 3,
  "requestNotes": "Student forgot password"
}
```

**Request Body Fields:**
- `requestType` (required): Type of request
  - `student_password` - Password change for student
  - `staff_password` - Password change for staff
- `targetTable` (required): Target table - `Student` or `Staffs`
- `targetId` (required): ID of the student/staff
- `requestData` (required): Object containing the changes (password in plain text)
- `requestedById` (required): ID of the user creating the request
- `requestNotes` (optional): Additional notes about the request

**Response:**
```json
{
  "id": 1,
  "requestType": "student_password",
  "targetTable": "Student",
  "targetId": 5,
  "requestData": "{\"password\":\"NewPassword123\"}",
  "status": "pending",
  "requestedById": 3,
  "approvedById": null,
  "requestNotes": "Student forgot password",
  "approvalNotes": null,
  "createdAt": "2025-11-09T10:00:00.000Z",
  "processedAt": null
}
```

**Example:**
```bash
curl -X POST http://localhost:5000/approvals \
  -H "Content-Type: application/json" \
  -d '{
    "requestType": "student_password",
    "targetTable": "Student",
    "targetId": 5,
    "requestData": {
      "password": "NewPassword123"
    },
    "requestedById": 3,
    "requestNotes": "Student forgot password"
  }'
```

---

## 📌 4. PUT Approve/Reject Request

**Endpoint:** `PUT /approvals/:id`

**Description:** Approves or rejects a pending approval request. If approved, automatically updates the password in both the Student/Staff table AND the linked User table.

**URL Parameters:**
- `id` (required): Approval request ID

**Request Body:**
```json
{
  "status": "approved",
  "approvedById": 1,
  "approvalNotes": "Approved by Super Admin"
}
```

**Request Body Fields:**
- `status` (required): Must be either `approved` or `rejected`
- `approvedById` (required): ID of the user approving/rejecting
- `approvalNotes` (optional): Notes from the approver

**Response:**
```json
{
  "id": 1,
  "requestType": "student_password",
  "targetTable": "Student",
  "targetId": 5,
  "requestData": "{\"password\":\"NewPassword123\"}",
  "status": "approved",
  "requestedById": 3,
  "requestedBy": {
    "id": 3,
    "username": "admin01",
    "fullName": "Admin User",
    "role": "admin"
  },
  "approvedById": 1,
  "approvedBy": {
    "id": 1,
    "username": "superadmin",
    "fullName": "Super Admin",
    "role": "superadmin"
  },
  "requestNotes": "Student forgot password",
  "approvalNotes": "Approved by Super Admin",
  "createdAt": "2025-11-09T10:00:00.000Z",
  "processedAt": "2025-11-09T10:15:00.000Z"
}
```

**What Happens on Approval:**
1. Request status is updated to `approved`
2. Password is **hashed using bcrypt**
3. Password is updated in the **Student/Staff table**
4. Password is **also updated in the linked User table** (if a user account exists)
5. Both updates happen in the same transaction

**Example - Approve:**
```bash
curl -X PUT http://localhost:5000/approvals/1 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "approved",
    "approvedById": 1,
    "approvalNotes": "Approved by Super Admin"
  }'
```

**Example - Reject:**
```bash
curl -X PUT http://localhost:5000/approvals/1 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "rejected",
    "approvedById": 1,
    "approvalNotes": "Reason for rejection"
  }'
```

---

## 📌 5. DELETE Cancel Request

**Endpoint:** `DELETE /approvals/:id`

**Description:** Cancels a pending approval request (usually by the requester).

**URL Parameters:**
- `id` (required): Approval request ID

**Response:**
```json
{
  "success": true
}
```

**Example:**
```bash
curl -X DELETE http://localhost:5000/approvals/1
```

---

## 🔄 Workflow Process

### Password Change Workflow:

1. **Request Creation** (Admin/Editor)
   - Admin/Editor creates a password change request via `POST /approvals`
   - Request status: `pending`
   - Password is stored in plain text in `requestData` (will be hashed on approval)

2. **Review** (Super Admin / Authorized Admin)
   - Super Admin or Admin with `canApprove` permission reviews the request
   - Can view request details, requester info, and notes

3. **Approval/Rejection**
   - **If Approved:**
     - Password is hashed using bcrypt (salt rounds: 10)
     - Updated in Student/Staff table
     - Updated in linked User table (if exists)
     - Request status: `approved`
     - `processedAt` timestamp recorded
   - **If Rejected:**
     - No database changes are made
     - Request status: `rejected`
     - Rejection notes recorded

4. **Cancellation** (Optional)
   - Requester can cancel their own pending requests
   - Request is deleted from the database

---

## 🔐 Security Features

1. **Password Hashing:**
   - All passwords are hashed using bcryptjs before storage
   - Plain text passwords are only in the request payload, never stored

2. **Dual Update:**
   - On approval, both Student/Staff AND User tables are updated
   - Ensures login credentials stay synchronized

3. **Status Validation:**
   - Only `pending` requests can be processed
   - Prevents duplicate approvals/rejections

4. **Request Type Validation:**
   - Only valid request types are processed
   - Unknown types are logged and rejected

---

## 📊 Database Schema

### ApprovalRequest Table:
```prisma
model ApprovalRequest {
  id              Int       @id @default(autoincrement())
  requestType     String    // "student_password", "staff_password", etc.
  targetTable     String    // "Student", "Staffs", etc.
  targetId        Int       // ID of the target record
  requestData     String    // JSON string of changes
  status          String    @default("pending") // "pending", "approved", "rejected"
  requestedById   Int       // User who created the request
  requestedBy     User      @relation("RequestCreator", fields: [requestedById], references: [id])
  approvedById    Int?      // User who approved/rejected
  approvedBy      User?     @relation("RequestApprover", fields: [approvedById], references: [id])
  requestNotes    String?   // Notes from requester
  approvalNotes   String?   // Notes from approver
  createdAt       DateTime  @default(now())
  processedAt     DateTime? // When approved/rejected
}
```

---

## 🧪 Testing

### Test Scenario 1: Password Change Request
```bash
# 1. Create a password change request
curl -X POST http://localhost:5000/approvals \
  -H "Content-Type: application/json" \
  -d '{
    "requestType": "student_password",
    "targetTable": "Student",
    "targetId": 1,
    "requestData": {"password": "NewPass123"},
    "requestedById": 2,
    "requestNotes": "Student forgot password"
  }'

# 2. Get pending requests
curl http://localhost:5000/approvals?status=pending

# 3. Approve the request
curl -X PUT http://localhost:5000/approvals/1 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "approved",
    "approvedById": 1,
    "approvalNotes": "Approved"
  }'

# 4. Verify password was updated in User table
# (Login with new password should work)
```

---

## 🚨 Error Handling

### Common Errors:

1. **Invalid Status:**
   ```json
   {
     "error": "Invalid status. Must be 'approved' or 'rejected'"
   }
   ```

2. **Request Not Found:**
   ```json
   {
     "error": "Request not found"
   }
   ```

3. **Already Processed:**
   ```json
   {
     "error": "Request has already been processed"
   }
   ```

4. **Database Error:**
   ```json
   {
     "error": "Error message here"
   }
   ```

---

## 📝 Notes

- Passwords are **never stored in plain text** in the main database
- The `requestData` field temporarily holds plain text password during approval process
- On approval, password is immediately hashed before updating both tables
- Bulk approve/reject operations call this API multiple times in parallel
- The API automatically maintains synchronization between Student/Staff and User tables

---

## 🔗 Related Documentation

- [APPROVAL_WORKFLOW_GUIDE.md](./APPROVAL_WORKFLOW_GUIDE.md) - Frontend workflow
- [AUTHENTICATION_GUIDE.md](./AUTHENTICATION_GUIDE.md) - Auth system
- [SUPERADMIN_SETUP.md](./SUPERADMIN_SETUP.md) - Role-based permissions

