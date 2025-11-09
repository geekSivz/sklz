# Quick Setup Guide for Authentication

## Step-by-Step Setup

### 1. Install bcryptjs Package

```powershell
cd D:\Projects\CursorAI\sklz\backend
npm install bcryptjs
```

### 2. Generate Prisma Client with New User Model

```powershell
cd D:\Projects\CursorAI\sklz\backend
npx prisma generate
```

### 3. Create Migration for User Table

```powershell
cd D:\Projects\CursorAI\sklz\backend
npx prisma migrate dev --name add_user_auth
```

### 4. Seed Default Admin User

```powershell
cd D:\Projects\CursorAI\sklz\backend
npm run seed
```

**Expected Output:**
```
✅ Default admin user created:
   Username: admin
   Password: admin123
   Email: admin@sklz.local
   Role: admin

✅ Default settings created
   App Title: SKLZ School Management
   Theme Color: #ffffff

🎉 Database seeding completed!
```

### 5. Start Backend Server

```powershell
cd D:\Projects\CursorAI\sklz\backend
node index.js
```

**Expected Output:**
```
[SUCCESS] Backend server running on http://localhost:4000
[INFO] API endpoints available:
  - POST   http://localhost:4000/auth/login
  - POST   http://localhost:4000/auth/logout
  - GET    http://localhost:4000/users
  - POST   http://localhost:4000/users
  ...
```

### 6. Start Frontend Server

Open a **new PowerShell window**:

```powershell
cd D:\Projects\CursorAI\sklz\frontend
npm run dev
```

### 7. Access the Application

Open browser and navigate to: `http://localhost:3000`

You'll be redirected to the login page.

**Login with:**
- **Username:** `admin`
- **Password:** `admin123`

## Default User Credentials

| Username | Password | Role | Permissions |
|----------|----------|------|-------------|
| admin | admin123 | Admin | Full access (view, add, edit, delete, user management) |

## Quick Test Checklist

After logging in as admin:

- [ ] Can see Students tab
- [ ] Can see Staff tab
- [ ] Can see **Users** tab (admin only)
- [ ] Can add/edit/delete students
- [ ] Can add/edit/delete staff
- [ ] Can create new users
- [ ] User info displayed in header (name and role)
- [ ] Logout button works

## Create Additional Test Users

### Create Editor User

1. Click **Users** tab
2. Click **Add** button
3. Fill in:
   - Username: `editor`
   - Password: `editor123`
   - Full Name: `Test Editor`
   - Email: `editor@test.com`
   - Role: **Editor - Can edit data**
4. Click **Add**

### Create Viewer User

1. Click **Users** tab
2. Click **Add** button
3. Fill in:
   - Username: `viewer`
   - Password: `viewer123`
   - Full Name: `Test Viewer`
   - Email: `viewer@test.com`
   - Role: **Viewer - Read only**
4. Click **Add**

## Test Different Roles

### Test as Editor

1. Logout
2. Login with:
   - Username: `editor`
   - Password: `editor123`
3. Verify:
   - ✅ Can see Students and Staff tabs
   - ✅ Can click Add button
   - ✅ Can click Edit button
   - ❌ Cannot see Delete button
   - ❌ Cannot see Users tab

### Test as Viewer

1. Logout
2. Login with:
   - Username: `viewer`
   - Password: `viewer123`
3. Verify:
   - ✅ Can see Students and Staff tabs
   - ✅ Can view all data
   - ❌ Cannot see Add button
   - ❌ Cannot see Edit button
   - ❌ Cannot see Delete button
   - ❌ Cannot see Users tab

## Troubleshooting

### "Cannot find module 'bcryptjs'"

**Solution:**
```powershell
cd D:\Projects\CursorAI\sklz\backend
npm install
```

### Migration Error: Table Already Exists

**Solution:**
```powershell
cd D:\Projects\CursorAI\sklz\backend
# Delete the database
Remove-Item dev.db -Force
# Recreate everything
npx prisma migrate dev --name init_with_auth
npm run seed
```

### "Invalid username or password" on Login

**Solution:**
1. Ensure backend is running
2. Ensure seed script was run successfully
3. Check browser console for errors
4. Verify credentials: `admin` / `admin123`

### Users Tab Not Showing

**Solution:**
- Users tab only visible to **Admin** role
- Login as `admin` to see it
- Editors and Viewers cannot see this tab

### Can't See Delete Button

**Solution:**
- Delete button only visible to **Admin** role
- Editors can only Add/Edit
- Viewers have no action buttons

## One-Command Setup (After Dependencies Installed)

```powershell
cd D:\Projects\CursorAI\sklz\backend
npx prisma generate && npx prisma migrate dev --name add_user_auth && npm run seed && Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd D:\Projects\CursorAI\sklz\backend; node index.js" ; Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd D:\Projects\CursorAI\sklz\frontend; npm run dev"
```

This will:
1. Generate Prisma client
2. Run migration
3. Seed default data
4. Start backend server (new window)
5. Start frontend server (new window)

## Security Reminder

⚠️ **IMPORTANT:** Change the default admin password after first login!

1. Go to Users tab
2. Click Edit on admin user
3. Enter new password
4. Click Update

## Next Steps

- Read `AUTHENTICATION_GUIDE.md` for complete documentation
- Create users for your team
- Assign appropriate roles
- Test all permission levels
- Change default admin password

