# 🎓 SKLZ - School Information Management System

A modern, full-stack school management application with customizable themes and plug-and-play architecture.

---

## ⚡ Quick Start (First Time)

```powershell
# 1. Navigate to project
cd D:\Projects\CursorAI\sklz

# 2. Setup backend database (one-time only)
cd backend
npx prisma generate
npx prisma migrate dev --name init

# 3. Start the application
cd ..
.\start.ps1
```

**That's it!** Browser opens at http://localhost:3000

📖 **New to the project?** Read [`QUICK_START.md`](QUICK_START.md) for detailed step-by-step guide.

---

## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Running the Application](#running-the-application)
- [Application Features](#application-features)
- [Architecture](#architecture)

---

## ✨ Features

### Core Functionality
- ✅ **Student Management**: Add, Edit, Delete student records
- ✅ **Modern UI**: Beautiful, responsive design with animations
- ✅ **Customizable Theming**: Dynamic color themes and branding
- ✅ **Logo Upload**: Support for URL or file upload
- ✅ **Real-time Updates**: Instant UI updates without page refresh
- ✅ **SQLite Database**: Lightweight, file-based database
- ✅ **RESTful API**: Clean, documented API endpoints

### Design Features
- 🎨 Animated gradient backgrounds
- 💎 Glassmorphism effects with backdrop blur
- ✨ Smooth transitions and hover effects
- 🎭 Royal, professional appearance
- 📱 Fully responsive (mobile, tablet, desktop)
- 🎴 **Modern card-based layout** (no tables!)
- 🌈 **Tailwind CSS** for rapid styling
- 💫 Staggered entrance animations

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Language**: JavaScript (ES6+)
- **Styling**: Tailwind CSS (utility-first)
- **State Management**: React Hooks
- **Layout**: Card-based grid (responsive)

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: SQLite
- **File Upload**: Multer

---

## 📁 Project Structure

```
sklz/
├── backend/                    # Node.js backend
│   ├── prisma/
│   │   └── schema.prisma      # Database schema
│   ├── uploads/               # Uploaded logo files
│   ├── index.js               # Express server
│   ├── package.json
│   └── dev.db                 # SQLite database
│
├── frontend/                   # Next.js frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── index.jsx      # Main application
│   │   │   ├── page.jsx       # Next.js entry point
│   │   │   └── styles.module.css
│   │   ├── components/        # Reusable components
│   │   │   ├── Header/
│   │   │   ├── StudentForm/
│   │   │   ├── StudentTable/
│   │   │   └── Settings/
│   │   └── utils/             # Helper functions
│   │       ├── api.js         # API calls
│   │       └── theme.js       # Theme utilities
│   ├── package.json
│   └── ARCHITECTURE.md        # Frontend architecture docs
│
└── README.md                   # This file
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18 or higher
- **npm**: v9 or higher
- **Git**: For version control

### Installation

#### 1. Clone or Navigate to Project
```powershell
cd D:\Projects\CursorAI\sklz
```

#### 2. Install Backend Dependencies
```powershell
cd backend
npm install
```

#### 3. Set Up Database
```powershell
# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init
```

#### 4. Install Frontend Dependencies
```powershell
cd ../frontend
npm install
```

---

## ▶️ Running the Application

### 🚀 Method 1: Automated Start (Recommended)

**Simply run the startup script:**
```powershell
cd D:\Projects\CursorAI\sklz
.\start.ps1
```

This will:
- ✅ Start backend server on port 4000
- ✅ Start frontend server on port 3000
- ✅ Open browser automatically
- ✅ Keep both terminals visible

**To stop all servers:**
```powershell
.\stop.ps1
```

---

### Method 2: Manual Start (Two Terminals)

#### Terminal 1 - Backend Server
```powershell
cd D:\Projects\CursorAI\sklz\backend
node index.js
```
**Expected Output:**
```
Backend server running on http://localhost:4000
```

#### Terminal 2 - Frontend Server
```powershell
cd D:\Projects\CursorAI\sklz\frontend
npm run dev
```
**Expected Output:**
```
▲ Next.js 16.0.1
- Local:        http://localhost:3000
```

### Method 2: Quick Start (PowerShell)

Create a start script in the `sklz` root folder:

**File: `sklz/start.ps1`**
```powershell
# Start backend in background
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; node index.js"

# Wait 2 seconds
Start-Sleep -Seconds 2

# Start frontend in background
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host "✅ Servers starting..."
Write-Host "Backend: http://localhost:4000"
Write-Host "Frontend: http://localhost:3000"
```

Run it:
```powershell
.\start.ps1
```

---

## 🌐 Accessing the Application

### Open in Browser
Once both servers are running:

1. **Main Application**: http://localhost:3000
2. **Backend API**: http://localhost:4000

### First Time Setup
1. Click the **⚙️ Settings** button (top-right corner)
2. Customize your application:
   - **App Title**: Change the application name
   - **Theme Color**: Pick your brand color
   - **Logo**: Upload your school logo or provide a URL
3. Click **💾 Save Settings**

---

## 🎯 Application Features

### 1. Student Management

#### Add Student
1. Fill in the form: Name, Age, Class
2. Click **➕ Add Student**

#### Edit Student
1. Click **✏️ Edit** button on any student row
2. Modify the information
3. Click **💾 Update Student**

#### Delete Student
1. Click **🗑️ Delete** button
2. Confirm deletion

### 2. Theme Customization

#### Change Theme Color
1. Open Settings (⚙️ button)
2. Click the color picker or enter hex code
3. See instant preview
4. Save to apply across the entire app

#### Upload Logo

**Option A: URL**
1. Settings → Logo → 🔗 URL
2. Paste image URL
3. Save Settings

**Option B: File Upload**
1. Settings → Logo → 📁 Upload File
2. Choose image (PNG, JPG, SVG, GIF)
3. See preview
4. Save Settings

---

## 🔧 Configuration

### Backend Port
Default: `4000`

To change, edit `backend/index.js`:
```javascript
const PORT = 4000; // Change this
```

### Frontend Port
Default: `3000`

To change, run:
```powershell
npm run dev -- -p 3001
```

### Database Location
SQLite database: `backend/dev.db`

---

## 📊 API Endpoints

### Students
- `GET /students` - Get all students
- `POST /students` - Create student
- `PUT /students/:id` - Update student
- `DELETE /students/:id` - Delete student

### Settings
- `GET /settings` - Get application settings
- `PUT /settings` - Update settings
- `POST /upload-logo` - Upload logo file

---

## 🐛 Troubleshooting

### Backend Won't Start
**Error**: `Cannot find module '@prisma/client'`

**Solution**:
```powershell
cd backend
npx prisma generate
```

### Frontend Shows Blank Page
**Check**: Is backend running?
```powershell
# Test backend
curl http://localhost:4000/students
```

### Port Already in Use
**Error**: `EADDRINUSE`

**Solution**:
```powershell
# Kill process on port 3000 or 4000
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Database Errors
**Reset Database**:
```powershell
cd backend
del dev.db
npx prisma migrate dev --name reset
```

---

## 🎨 Customization

### Default Theme Color
Edit `frontend/src/utils/theme.js`:
```javascript
export const DEFAULT_SETTINGS = {
  appTitle: "Your School Name",
  themeColor: "#your-color",
  logoUrl: ""
};
```

### Styling
All styles are in component-specific `.module.css` files.
See `frontend/ARCHITECTURE.md` for details.

---

## 📦 Build for Production

### Backend
```powershell
cd backend
# Already production-ready
```

### Frontend
```powershell
cd frontend
npm run build
npm start
```

---

## 🔐 Security Notes

- ⚠️ This is a demo application
- 🔒 Add authentication before production use
- 🛡️ Implement input validation
- 🔑 Use environment variables for sensitive data

---

## 📝 License

MIT License - Feel free to use and modify

---

## 👨‍💻 Development

### Code Structure
See `frontend/ARCHITECTURE.md` for detailed architecture documentation.

### Adding Features
1. Create component in `frontend/src/components/`
2. Add API endpoint in `backend/index.js`
3. Update Prisma schema if needed
4. Run migrations

---

## 📞 Support

For issues or questions:
1. Check `ARCHITECTURE.md`
2. Review this README
3. Check console for errors

---

**Last Updated**: November 9, 2025  
**Version**: 2.0 (Refactored Architecture)

---

## 🎉 Quick Commands Cheat Sheet

```powershell
# Start Backend
cd backend && node index.js

# Start Frontend
cd frontend && npm run dev

# Reset Database
cd backend && del dev.db && npx prisma migrate dev

# Install Dependencies
cd backend && npm install
cd frontend && npm install

# Generate Prisma Client
cd backend && npx prisma generate
```

---

---

## 📚 Documentation Index

| Document | Description |
|----------|-------------|
| **[README.md](README.md)** | Main documentation (you are here) |
| **[QUICK_START.md](QUICK_START.md)** | Fast 5-minute setup guide |
| **[frontend/ARCHITECTURE.md](frontend/ARCHITECTURE.md)** | Frontend code architecture |
| **[frontend/TAILWIND_MIGRATION.md](frontend/TAILWIND_MIGRATION.md)** | Tailwind CSS migration guide |
| **[backend/README.md](backend/README.md)** | Backend API documentation |
| **start.ps1** | Automated startup script |
| **stop.ps1** | Stop all servers script |

---

**Enjoy using SKLZ! 🎓✨**

