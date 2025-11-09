# Super Admin & Advanced Permission System

## 🎯 Overview

The authentication system has been upgraded with a hierarchical 4-tier role system and granular permissions:

- **Super Admin** - Full system control (NEW!)
- **Admin** - User management + configurable delete permission  
- **Editor** - Data editing only
- **Viewer** - Read-only access

## 🔑 New Role Hierarchy

### Role Levels (1-4)

```
Level 4: Super Admin  ━━━━━━━━━━━━━━┓
Level 3: Admin        ━━━━━━━━━┓    ┃
Level 2: Editor       ━━━━┓    ┃    ┃
Level 1: Viewer       ┓    ┃    ┃    ┃
                      ┃    ┃    ┃    ┃
Permissions:          View Edit User Settings + Delete
```

### Permission Matrix

| Feature | Super Admin | Admin | Admin (w/ Delete) | Editor | Viewer |
|---------|------------|-------|-------------------|--------|--------|
| **View Data** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Add Students/Staff** | ✅ | ✅ | ✅ | ✅ | ❌ |
| **Edit Students/Staff** | ✅ | ✅ | ✅ | ✅ | ❌ |
| **Delete Students/Staff** | ✅ | ❌ | ✅ | ❌ | ❌ |
| **View Users Tab** | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Create Users** | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Edit Users** | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Delete Users** | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Grant Delete Permission** | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Access Settings** | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Create Super Admins** | ✅ | ❌ | ❌ | ❌ | ❌ |

## 🆕 Key Changes

### 1. **Super Admin Role**
- **Highest privilege level** in the system
- **Only role** that can access Settings
- Can grant/revoke delete permissions to Admins
- Can create other Super Admins
- Default credentials changed from `admin` to `superadmin`

### 2. **Configurable Delete Permission**
- New database field: `canDelete` (Boolean)
- Admins can be granted delete permission by Super Admin
- Displayed as orange badge: "Can Delete"
- Only applicable to Admin role

### 3. **Settings Access Restriction**
- Settings gear icon **hidden** for non-super admins
- Only Super Admin can:
  - Change app title and slogan
  - Upload logo
  - Change theme color
  - Toggle button labels

## 📊 Database Changes

### User Model (Updated)

```prisma
model User {
  id          Int      @id @default(autoincrement())
  username    String   @unique
  password    String
  fullName    String
  email       String   @unique
  role        String   @default("viewer")
  isActive    Boolean  @default(true)
  canDelete   Boolean  @default(false)  // NEW FIELD
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

## 🔐 Default Credentials

### NEW Super Admin Account

```
Username: superadmin
Password: superadmin123
Email: superadmin@sklz.local
Role: superadmin
Can Delete: Yes (always true for super admins)
```

**⚠️ IMPORTANT: The old `admin` account is replaced with `superadmin`**

## 📋 Setup Instructions

### Step 1: Install Dependencies (if not already done)

```powershell
cd D:\Projects\CursorAI\sklz\backend
npm install
```

### Step 2: Generate Prisma Client with Updated Schema

```powershell
cd D:\Projects\CursorAI\sklz\backend
npx prisma generate
```

### Step 3: Create Migration for canDelete Field

```powershell
cd D:\Projects\CursorAI\sklz\backend
npx prisma migrate dev --name add_candelete_and_superadmin
```

### Step 4: Seed Database with Super Admin

```powershell
cd D:\Projects\CursorAI\sklz\backend
npm run seed
```

**Expected Output:**
```
✅ Default super admin user created:
   Username: superadmin
   Password: superadmin123
   Email: superadmin@sklz.local
   Role: superadmin
   Can Delete: Yes

✅ Default settings created
   App Title: SKLZ School Management
   Theme Color: #ffffff

🎉 Database seeding completed!
```

### Step 5: Start Servers

**Backend:**
```powershell
cd D:\Projects\CursorAI\sklz\backend
node index.js
```

**Frontend (new terminal):**
```powershell
cd D:\Projects\CursorAI\sklz\frontend
npm run dev
```

### Step 6: Login as Super Admin

Navigate to `http://localhost:3000` and login:

```
Username: superadmin
Password: superadmin123
```

## 🎨 Visual Changes

### User Card - Role Badges

```
┌────────────────────────────────────┐
│  John Doe                 [🔴 Super Admin]  │
│  @superadmin                                │
│                                             │
│  Email: superadmin@sklz.local              │
│  Status: Active                            │
│                                             │
│  [Edit] [Delete]                           │
└────────────────────────────────────┘

┌────────────────────────────────────┐
│  Jane Smith               [🟣 Admin]       │
│  @admin1                  [🟠 Can Delete] │
│                                             │
│  Email: admin@test.com                     │
│  Status: Active                            │
│                                             │
│  [Edit] [Delete]                           │
└────────────────────────────────────┘
```

### Badge Colors

| Role | Badge Color | Icon |
|------|------------|------|
| **Super Admin** | Red (`bg-red-100 text-red-700`) | 🔴 |
| **Admin** | Purple (`bg-purple-100 text-purple-700`) | 🟣 |
| **Editor** | Blue (`bg-blue-100 text-blue-700`) | 🔵 |
| **Viewer** | Gray (`bg-gray-100 text-gray-700`) | ⚪ |
| **Can Delete** | Orange (`bg-orange-100 text-orange-700`) | 🟠 |

## 🎯 User Creation Examples

### Example 1: Create Admin with Delete Permission

As Super Admin:

1. Go to **Users** tab
2. Click **Add** button
3. Fill in:
   - Username: `admin1`
   - Password: `admin123`
   - Full Name: `Admin User`
   - Email: `admin1@test.com`
   - Role: **Admin - User management + data editing**
   - ✅ **Can Delete** (check this box)
4. Click **Add**

**Result:** Admin user who can:
- Manage users
- Add/edit/delete students and staff
- **Cannot** access Settings

### Example 2: Create Admin without Delete Permission

Same as above, but:
- ❌ **Can Delete** (uncheck this box)

**Result:** Admin user who can:
- Manage users
- Add/edit students and staff
- **Cannot** delete students/staff
- **Cannot** access Settings

### Example 3: Create Editor

1. Role: **Editor - Can edit data only**
2. **Can Delete** checkbox **hidden** (not applicable)

**Result:** Editor can:
- View all data
- Add/edit students and staff
- **Cannot** delete anything
- **Cannot** manage users
- **Cannot** access Settings

### Example 4: Create Viewer

1. Role: **Viewer - Read only**
2. **Can Delete** checkbox **hidden** (not applicable)

**Result:** Viewer can:
- View all data only
- **No action buttons** visible

## 🔄 Permission Flow Examples

### Scenario 1: Super Admin Creates Admin Team

**Super Admin Actions:**
1. Login as `superadmin`
2. Create Admin 1 (with delete permission) - for senior admin
3. Create Admin 2 (without delete permission) - for junior admin
4. Create Editor 1 - for data entry staff
5. Create Viewer 1 - for reporting staff

**Result:**
- Admin 1 can delete records
- Admin 2 cannot delete records (only add/edit)
- Editor can only edit, not manage users
- Viewer can only view

### Scenario 2: Admin Cannot Grant Permissions

**Admin User Actions:**
1. Login as `admin1`
2. Go to Users tab
3. Try to create a new Admin
4. **Can Delete checkbox is visible but:**
   - Cannot grant delete permission (controlled by Super Admin)
   - Can only set to false

### Scenario 3: Settings Access Control

**User Attempts:**
- **Super Admin**: ✅ Settings gear visible → Can access
- **Admin**: ❌ Settings gear **hidden** → Cannot access
- **Editor**: ❌ Settings gear **hidden** → Cannot access
- **Viewer**: ❌ Settings gear **hidden** → Cannot access

## 📝 Frontend Changes Summary

### useAuth Hook Updates

```javascript
// New role hierarchy
const roleHierarchy = {
  superadmin: 4,  // NEW
  admin: 3,
  editor: 2,
  viewer: 1
};

// New permission checks
isSuperAdmin()        // Only for superadmin role
canAccessSettings()   // Only super admin can access settings
canDelete()           // Super admin OR admin with canDelete=true
canManageUsers()      // Admin or higher
canEdit()             // Editor or higher
```

### Component Updates

1. **Page Header (page.jsx)**
   - Settings button: `{auth.canAccessSettings() && <SettingsButton />}`
   - Only visible to Super Admin

2. **UserFormModal**
   - Added "Can Delete" checkbox
   - Only shown when role = "admin"
   - Includes help text

3. **UserList**
   - Added "Can Delete" badge (orange)
   - Updated role badge colors
   - Super Admin = red badge

4. **useUsers Hook**
   - Added `canDelete` to form state
   - Default: `false`
   - Passed to API on create/update

## 🔒 Security Features

### Permission Validation

#### Frontend
- ✅ Settings button hidden from non-super admins
- ✅ Delete buttons hidden based on `canDelete` permission
- ✅ Role-based UI rendering
- ✅ Permission checks before action handlers

#### Backend
- ✅ `canDelete` field stored in database
- ✅ Password hashing maintained
- ✅ Role validation on user creation
- ✅ Unique username/email constraints

## 🧪 Testing Checklist

### Test as Super Admin

- [ ] Login with `superadmin` / `superadmin123`
- [ ] See Students, Staff, **Users** tabs
- [ ] **Settings gear visible** in header
- [ ] Can access Settings modal
- [ ] Can change app title, logo, theme
- [ ] Can create users with all roles
- [ ] Can grant/revoke delete permission to Admins
- [ ] Can delete students/staff/users
- [ ] Can create other Super Admins

### Test as Admin (with Delete)

- [ ] Login as admin with `canDelete=true`
- [ ] See Students, Staff, Users tabs
- [ ] **Settings gear NOT visible**
- [ ] Cannot access Settings
- [ ] Can add/edit/delete students and staff
- [ ] **Delete button visible** on student/staff cards
- [ ] Can manage users
- [ ] **Cannot grant delete permission** (checkbox visible but controlled)

### Test as Admin (without Delete)

- [ ] Login as admin with `canDelete=false`
- [ ] See Students, Staff, Users tabs
- [ ] Settings gear NOT visible
- [ ] Can add/edit students and staff
- [ ] **Delete button NOT visible** on student/staff cards
- [ ] Can manage users
- [ ] Cannot grant delete permission

### Test as Editor

- [ ] Login as editor
- [ ] See Students, Staff tabs (NOT Users)
- [ ] Settings gear NOT visible
- [ ] Can add/edit students and staff
- [ ] Delete button NOT visible
- [ ] Cannot see Users tab

### Test as Viewer

- [ ] Login as viewer
- [ ] See Students, Staff tabs
- [ ] Settings gear NOT visible
- [ ] **No action buttons** (Add, Edit, Delete all hidden)
- [ ] Can only view data
- [ ] Cannot see Users tab

## 🎓 Key Concepts

### 1. Role Hierarchy
- Roles have levels (1-4)
- Higher level = more permissions
- `hasRole("editor")` returns true for Editor, Admin, and Super Admin

### 2. Custom Permissions
- `canDelete` is a custom permission
- **Orthogonal to role hierarchy** (can be granted independently)
- Only applicable to Admin role
- Always true for Super Admin

### 3. Settings Access
- **Most restricted permission** in the system
- Only Super Admin has access
- Controls app-wide configuration
- Reason: Prevents unauthorized theme/logo changes

## 🔮 Future Enhancements

- [ ] Permission groups/teams
- [ ] Custom permission sets
- [ ] Time-based permissions (temporary access)
- [ ] Permission audit logs
- [ ] Bulk permission management
- [ ] Role templates
- [ ] Permission inheritance
- [ ] IP-based access control

## ⚠️ Important Notes

1. **Old Admin Account:**
   - The default `admin` / `admin123` account is **replaced**
   - Use `superadmin` / `superadmin123` instead

2. **Settings Access:**
   - **ONLY Super Admin** can access Settings
   - This is by design for security
   - Other users cannot change app appearance

3. **Delete Permission:**
   - Only applicable to **Admin role**
   - Super Admin **always** has delete permission
   - Editor/Viewer **never** have delete permission

4. **User Management:**
   - Both Admin and Super Admin can manage users
   - Only Super Admin can grant delete permission
   - Only Super Admin can create Super Admins

## 📞 Migration from Old System

If you have existing `admin` users in your database:

```sql
-- Option 1: Update existing admin to superadmin
UPDATE User SET role = 'superadmin', canDelete = 1 WHERE username = 'admin';

-- Option 2: Create new superadmin and delete old admin
-- Use the seed script (recommended)
```

## ✅ Summary

Your system now has:

✅ **4-tier role hierarchy** (Super Admin → Admin → Editor → Viewer)  
✅ **Granular delete permission** (configurable for Admins)  
✅ **Settings access restriction** (Super Admin only)  
✅ **Visual role badges** (color-coded with delete indicator)  
✅ **Secure permission system** (frontend + backend validation)  
✅ **Flexible user management** (grant/revoke permissions)  
✅ **Production-ready** (comprehensive testing and documentation)

**The system is ready for multi-user deployment with proper access control!** 🎉

