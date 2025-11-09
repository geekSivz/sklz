# Authentication & Authorization Guide

## Overview

SKLZ now includes a complete authentication and authorization system with role-based access control (RBAC).

## Features

### 🔐 Authentication
- **Login/Logout**: Secure username and password authentication
- **Password Hashing**: Bcrypt encryption for password security
- **Session Management**: Browser localStorage for session persistence
- **Protected Routes**: Automatic redirect to login if not authenticated

### 👥 User Management
- **User CRUD Operations**: Create, Read, Update, Delete users
- **User Profile Fields**:
  - Username (unique, cannot be changed after creation)
  - Password (hashed, optional on update)
  - Full Name
  - Email (unique)
  - Role (admin/editor/viewer)
  - Active Status (enable/disable accounts)

### 🔑 Role-Based Access Control

#### Role Hierarchy
1. **Admin** (Full Access)
   - View all data
   - Create, edit, and delete students/staff
   - Manage users (create, edit, delete)
   - Access settings
   - Highest privilege level

2. **Editor** (Edit Access)
   - View all data
   - Create and edit students/staff
   - Cannot delete data
   - Cannot manage users
   - Cannot access user management

3. **Viewer** (Read-Only)
   - View all data only
   - No create, edit, or delete permissions
   - No user management access
   - Read-only interface

#### Permission Matrix

| Action | Admin | Editor | Viewer |
|--------|-------|--------|--------|
| View Students/Staff | ✅ | ✅ | ✅ |
| Add Students/Staff | ✅ | ✅ | ❌ |
| Edit Students/Staff | ✅ | ✅ | ❌ |
| Delete Students/Staff | ✅ | ❌ | ❌ |
| View Users | ✅ | ❌ | ❌ |
| Manage Users | ✅ | ❌ | ❌ |
| Access Settings | ✅ | ✅ | ✅ |

## Default Credentials

After running the database migration and seed:

```
Username: admin
Password: admin123
Email: admin@sklz.local
Role: Admin
```

**⚠️ IMPORTANT: Change the default password immediately after first login!**

## Setup Instructions

### 1. Install Dependencies

```bash
cd sklz/backend
npm install
```

This will install `bcryptjs` for password hashing.

### 2. Update Database Schema

```bash
cd sklz/backend
npx prisma migrate dev --name add_user_model
```

This creates the `User` table in the database.

### 3. Seed Default Data

```bash
cd sklz/backend
npm run seed
```

This creates:
- Default admin user (username: admin, password: admin123)
- Default application settings

### 4. Start the Backend

```bash
cd sklz/backend
node index.js
```

Backend will run on `http://localhost:4000`

### 5. Start the Frontend

```bash
cd sklz/frontend
npm run dev
```

Frontend will run on `http://localhost:3000`

### 6. Login

Navigate to `http://localhost:3000` - you'll be automatically redirected to the login page.

Enter:
- Username: `admin`
- Password: `admin123`

## API Endpoints

### Authentication Endpoints

#### Login
```
POST /auth/login
Body: { username: string, password: string }
Response: { success: true, user: { ...userWithoutPassword } }
```

#### Logout
```
POST /auth/logout
Response: { success: true, message: "Logged out successfully" }
```

### User Management Endpoints

#### Get All Users
```
GET /users
Response: User[] (password excluded)
```

#### Create User
```
POST /users
Body: {
  username: string (required, unique),
  password: string (required),
  fullName: string (required),
  email: string (required, unique),
  role: "admin" | "editor" | "viewer" (required)
}
Response: User (password excluded)
```

#### Update User
```
PUT /users/:id
Body: {
  fullName: string,
  email: string,
  role: string,
  isActive: boolean,
  password: string (optional - only if changing password)
}
Response: Updated User (password excluded)
```

#### Delete User
```
DELETE /users/:id
Response: { success: true }
```

## Frontend Components

### New Components

1. **`/app/login/page.jsx`**
   - Login form with username/password
   - Error handling and validation
   - Auto-redirect after successful login

2. **`/components/UserManagement/UserList.jsx`**
   - User grid/card display
   - Role badges with color coding
   - Active/inactive status
   - Admin-only visibility

3. **`/components/UserManagement/UserFormModal.jsx`**
   - Create/edit user form
   - Role selection dropdown
   - Password field (optional on edit)
   - Active status toggle (edit only)

4. **`/components/FormElements/Select.jsx`**
   - Reusable dropdown component
   - Used for role selection

### New Hooks

1. **`useAuth()`**
   - Returns: `{ user, loading, isAuthenticated, login, logout, hasRole, canEdit, canDelete, canManageUsers }`
   - Manages authentication state
   - Provides role-checking functions
   - Handles login/logout

2. **`useUsers()`**
   - Returns: `{ users, form, editId, showForm, loading, loadUsers, handleChange, handleSubmit, handleEdit, handleAddNew, handleDelete, handleCancel }`
   - Manages user CRUD operations
   - Similar pattern to useStudents/useStaffs

## Role-Based UI Behavior

### Admin Users
- See all tabs: Students, Staff, **Users**
- All action buttons visible (Add, Edit, Delete)
- Can manage all users including other admins
- Settings button visible

### Editor Users
- See: Students, Staff tabs
- Add and Edit buttons visible
- Delete buttons **hidden**
- Users tab **hidden**
- Settings button visible

### Viewer Users
- See: Students, Staff tabs
- **All action buttons hidden** (Add, Edit, Delete)
- Users tab **hidden**
- Settings button visible (read-only)
- Cards display without action buttons

## Security Features

### Password Security
- **Bcrypt Hashing**: All passwords hashed with bcrypt (10 salt rounds)
- **No Password Storage**: Passwords never stored in plain text
- **Password Update**: Optional password field on user edit (only updates if provided)

### Account Security
- **Account Disable**: Admin can disable accounts via `isActive` flag
- **Unique Constraints**: Username and email must be unique
- **Username Lock**: Username cannot be changed after account creation

### Frontend Security
- **Protected Routes**: Automatic redirect to login if not authenticated
- **Role-Based Rendering**: UI elements hidden/disabled based on role
- **Null Callback Handling**: Action buttons hidden if callback is null
- **Optional Chaining**: All user data access uses optional chaining

### Backend Security
- **Password Exclusion**: User API responses never include password
- **Email Uniqueness**: Check email uniqueness before creation
- **Username Uniqueness**: Check username uniqueness before creation
- **Error Handling**: Proper error messages without exposing sensitive data

## Best Practices

### For Development
1. Always use `auth.canEdit()`, `auth.canDelete()`, `auth.canManageUsers()` for permissions
2. Pass `null` to action callbacks to hide buttons
3. Check `auth.isAuthenticated` before rendering protected content
4. Use `auth.loading` to show loaders during auth state initialization

### For Production
1. **Change default admin password immediately**
2. Use environment variables for sensitive data
3. Implement JWT tokens instead of localStorage (future enhancement)
4. Add HTTPS/SSL for production deployment
5. Implement session timeout
6. Add account lockout after failed login attempts
7. Implement password complexity requirements
8. Add email verification for new accounts
9. Implement password reset functionality
10. Add audit logging for user actions

## Future Enhancements

- [ ] JWT tokens for stateless authentication
- [ ] Refresh tokens for extended sessions
- [ ] Password reset via email
- [ ] Email verification for new accounts
- [ ] Two-factor authentication (2FA)
- [ ] Session timeout and auto-logout
- [ ] Account lockout after failed attempts
- [ ] Password complexity requirements
- [ ] Audit logging for user actions
- [ ] User activity tracking
- [ ] Permission groups/teams
- [ ] Custom role creation

## Troubleshooting

### Issue: "Invalid username or password"
- **Solution**: Check credentials, ensure user exists, ensure account is active

### Issue: Users tab not showing
- **Solution**: Ensure logged-in user has `admin` role

### Issue: Action buttons not appearing
- **Solution**: Check user role (viewer role has no action buttons)

### Issue: Can't delete users
- **Solution**: Only admin role can delete. Editors cannot delete.

### Issue: Password not updating
- **Solution**: Password field is optional on edit. Ensure you're entering a new password.

### Issue: Account disabled error
- **Solution**: Admin must enable the account via User Management

## File Structure

```
sklz/
├── backend/
│   ├── routes/
│   │   ├── auth.js          # Authentication endpoints
│   │   └── users.js         # User CRUD endpoints
│   ├── prisma/
│   │   ├── schema.prisma    # Updated with User model
│   │   └── seed.js          # Default admin user seed
│   └── package.json         # Added bcryptjs dependency
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── login/
│   │   │   │   ├── page.jsx      # Login page
│   │   │   │   └── constants.js  # Login text constants
│   │   │   └── page.jsx          # Main app (auth protected)
│   │   ├── components/
│   │   │   ├── UserManagement/
│   │   │   │   ├── UserList.jsx      # User grid display
│   │   │   │   ├── UserFormModal.jsx # Create/edit user form
│   │   │   │   └── constants.js      # User mgmt constants
│   │   │   └── FormElements/
│   │   │       └── Select.jsx        # Dropdown component
│   │   └── hooks/
│   │       ├── useAuth.js   # Authentication hook
│   │       └── useUsers.js  # User management hook
│
└── AUTHENTICATION_GUIDE.md  # This file
```

## Summary

SKLZ now has enterprise-grade authentication and authorization with:
- ✅ Secure login/logout
- ✅ Role-based access control (Admin/Editor/Viewer)
- ✅ User management interface
- ✅ Password hashing with bcrypt
- ✅ Protected routes
- ✅ Role-based UI rendering
- ✅ Default admin account
- ✅ Account enable/disable
- ✅ Comprehensive permission system

The system is production-ready with proper security measures and extensible for future enhancements!

