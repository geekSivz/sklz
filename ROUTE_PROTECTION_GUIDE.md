# Route Protection Guide

This guide explains how route protection and authentication redirects work in the application.

---

## 🔒 Authentication Flow

### 1. **User Not Logged In**

```
User tries to access any route
         ↓
Check localStorage for "user"
         ↓
    Not found?
         ↓
Redirect to /login
```

### 2. **User Logs In**

```
User enters credentials
         ↓
POST /auth/login
         ↓
Success? Store user in localStorage
         ↓
Redirect to / (main app)
         ↓
Cannot navigate back to /login
```

### 3. **User Already Logged In**

```
User tries to access /login
         ↓
Check localStorage for "user"
         ↓
    Found?
         ↓
Redirect to / (main app)
```

### 4. **User Logs Out**

```
User clicks Logout
         ↓
Clear localStorage
         ↓
Redirect to /login
         ↓
Cannot navigate back to protected routes
```

---

## 🛡️ Protected Routes

All routes except `/login` are protected and require authentication.

### Main Application (`/`)

**File:** `sklz/frontend/src/app/page.jsx`

**Protection Logic:**
```javascript
// 1. Show loader while checking authentication
if (auth?.loading) {
  return <Loader show={true} />;
}

// 2. Redirect to login if not authenticated
useEffect(() => {
  if (!auth?.loading && !auth?.isAuthenticated) {
    router?.replace("/login");
  }
}, [auth?.loading, auth?.isAuthenticated, router]);

// 3. Don't render content if not authenticated
if (!auth?.isAuthenticated) {
  return null;
}
```

**Features:**
- ✅ Shows loader during authentication check
- ✅ Redirects to `/login` if not authenticated
- ✅ Uses `router.replace()` to prevent back navigation
- ✅ Returns `null` to prevent content flash before redirect

---

### Students Page (`/students`)

**File:** `sklz/frontend/src/app/students/page.jsx`

**Protection Logic:**
```javascript
useEffect(() => {
  const storedUser = localStorage.getItem("user");
  
  if (!storedUser) {
    // Not authenticated, redirect to login
    router.replace("/login");
  } else {
    // Authenticated, redirect to home with students tab
    router.replace("/?tab=students");
  }
}, [router]);
```

**Flow:**
```
User accesses /students
         ↓
Check localStorage
         ↓
   Authenticated?
    ↓           ↓
   Yes          No
    ↓           ↓
/?tab=students  /login
```

---

### Staffs Page (`/staffs`)

**File:** `sklz/frontend/src/app/staffs/page.jsx`

**Protection Logic:**
```javascript
useEffect(() => {
  const storedUser = localStorage.getItem("user");
  
  if (!storedUser) {
    // Not authenticated, redirect to login
    router.replace("/login");
  } else {
    // Authenticated, redirect to home with staffs tab
    router.replace("/?tab=staffs");
  }
}, [router]);
```

**Flow:**
```
User accesses /staffs
         ↓
Check localStorage
         ↓
   Authenticated?
    ↓           ↓
   Yes          No
    ↓           ↓
/?tab=staffs   /login
```

---

### Login Page (`/login`)

**File:** `sklz/frontend/src/app/login/page.jsx`

**Protection Logic:**
```javascript
// Check if user is already logged in
useEffect(() => {
  const storedUser = localStorage.getItem("user");
  if (storedUser) {
    // User is already authenticated, redirect to home
    router.replace("/");
  }
}, [router]);

// After successful login
const handleSubmit = async (e) => {
  // ... login logic ...
  localStorage.setItem("user", JSON.stringify(data?.user));
  
  // Redirect to main app (use replace to prevent back navigation)
  router.replace("/");
};
```

**Flow:**
```
User accesses /login
         ↓
Check localStorage
         ↓
   Already logged in?
    ↓           ↓
   Yes          No
    ↓           ↓
    /      Show login form
```

---

## 🔑 Key Security Features

### 1. **No Back Navigation to Protected Routes**

Uses `router.replace()` instead of `router.push()` to prevent:
- Logged out users from going back to protected content
- Logged in users from navigating back to login page

```javascript
// ✅ Correct - replaces history entry
router.replace("/login");

// ❌ Wrong - allows back navigation
router.push("/login");
```

---

### 2. **Content Flash Prevention**

Main page doesn't render any content until authentication is confirmed:

```javascript
// Show loader during auth check
if (auth?.loading) {
  return <Loader show={true} />;
}

// Don't render if not authenticated
if (!auth?.isAuthenticated) {
  return null;
}

// Only now render the actual content
return <div>...</div>;
```

---

### 3. **Multiple Protection Layers**

Each protected route has multiple checks:

1. **useEffect redirect** - Redirects to `/login` if not authenticated
2. **Conditional rendering** - Returns `null` if not authenticated
3. **localStorage check** - Verifies user session exists

---

### 4. **Automatic Redirect After Login**

Login page automatically redirects authenticated users:

```javascript
// User is already logged in
useEffect(() => {
  if (localStorage.getItem("user")) {
    router.replace("/");  // Go to main app
  }
}, [router]);
```

---

## 🧪 Testing Scenarios

### Scenario 1: Unauthenticated User Tries to Access Protected Route

```bash
# 1. Clear localStorage (simulate logged out state)
localStorage.clear()

# 2. Try to access main page
Navigate to: http://localhost:3000/

# Expected Result:
# ✅ Automatically redirected to /login
# ✅ No content flash
# ✅ Cannot use back button to return to /
```

---

### Scenario 2: Unauthenticated User Tries to Access /students

```bash
# 1. Clear localStorage
localStorage.clear()

# 2. Try to access students page
Navigate to: http://localhost:3000/students

# Expected Result:
# ✅ Automatically redirected to /login
# ✅ No redirect to /?tab=students
```

---

### Scenario 3: User Logs In

```bash
# 1. Access login page
Navigate to: http://localhost:3000/login

# 2. Enter valid credentials
Username: superadmin
Password: admin123

# 3. Submit form

# Expected Result:
# ✅ Redirected to /
# ✅ Cannot use back button to return to /login
# ✅ User data stored in localStorage
```

---

### Scenario 4: Logged In User Tries to Access /login

```bash
# 1. Login successfully (user stored in localStorage)

# 2. Try to access login page manually
Navigate to: http://localhost:3000/login

# Expected Result:
# ✅ Automatically redirected to /
# ✅ Login form never shown
```

---

### Scenario 5: User Logs Out

```bash
# 1. User is logged in and viewing main app

# 2. Click Logout button

# Expected Result:
# ✅ localStorage cleared
# ✅ Redirected to /login
# ✅ Cannot use back button to return to protected routes
# ✅ Trying to access / redirects to /login
```

---

### Scenario 6: User Manually Changes URL

```bash
# 1. User is not logged in

# 2. Manually type in browser:
http://localhost:3000/
http://localhost:3000/students
http://localhost:3000/staffs
http://localhost:3000/?tab=users
http://localhost:3000/?tab=approvals

# Expected Result for ALL routes:
# ✅ Automatically redirected to /login
# ✅ No content displayed
# ✅ No API calls made
```

---

## 🔐 Authentication Storage

### localStorage Structure

```javascript
{
  "user": {
    "id": 1,
    "username": "superadmin",
    "fullName": "Super Admin",
    "email": "admin@sklz.com",
    "role": "superadmin",
    "userType": "admin",
    "isActive": true,
    "canDelete": false,
    "canApprove": true
  }
}
```

### Checking Authentication

```javascript
// Method 1: In components (using useAuth hook)
const auth = useAuth();
if (auth?.isAuthenticated) {
  // User is logged in
}

// Method 2: Direct localStorage check (in route guards)
const storedUser = localStorage.getItem("user");
if (storedUser) {
  // User is logged in
}
```

---

## 📝 Implementation Checklist

- ✅ Main page (`/`) - Protected with useAuth hook
- ✅ Students page (`/students`) - Protected with localStorage check
- ✅ Staffs page (`/staffs`) - Protected with localStorage check
- ✅ Login page (`/login`) - Redirects if already authenticated
- ✅ Uses `router.replace()` for all redirects
- ✅ No content flash before redirect
- ✅ Loader shown during authentication check
- ✅ Cannot navigate back to protected routes after logout
- ✅ Cannot navigate back to login after successful login
- ✅ Manual URL changes are caught and redirected

---

## 🚨 Security Notes

1. **Client-Side Protection Only**
   - This is client-side route protection
   - Backend APIs should also validate authentication
   - Never trust client-side data alone

2. **localStorage Security**
   - User data stored in plain text in localStorage
   - For production, consider using httpOnly cookies
   - Implement token expiration for better security

3. **Session Persistence**
   - User stays logged in even after browser refresh
   - Manual logout required to clear session
   - No automatic timeout (implement if needed)

---

## 🔗 Related Documentation

- [AUTHENTICATION_GUIDE.md](./AUTHENTICATION_GUIDE.md) - Full authentication system
- [SUPERADMIN_SETUP.md](./SUPERADMIN_SETUP.md) - Role-based access control
- [SETUP_AUTH.md](./SETUP_AUTH.md) - Authentication setup instructions

