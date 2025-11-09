# ⚡ SKLZ - Quick Start Guide

Get up and running in 5 minutes!

---

## 🎯 Steps to Run

### Step 1: Open Two PowerShell Terminals

Press `Win + X`, then select **Windows PowerShell** (Run twice to get 2 terminals)

---

### Step 2: Start Backend (Terminal 1)

```powershell
cd D:\Projects\CursorAI\sklz\backend
node index.js
```

**✅ Success when you see:**
```
Backend server running on http://localhost:4000
```

**⚠️ If you see errors:**

**Error: "Cannot find module '@prisma/client'"**
```powershell
npx prisma generate
node index.js
```

**Error: "Settings table not found"**
```powershell
npx prisma migrate dev --name init
node index.js
```

---

### Step 3: Start Frontend (Terminal 2)

```powershell
cd D:\Projects\CursorAI\sklz\frontend
npm run dev
```

**✅ Success when you see:**
```
▲ Next.js 16.0.1
- Local: http://localhost:3000
```

---

### Step 4: Open in Browser

**Open Chrome and visit:**
```
http://localhost:3000
```

---

## 🎨 First Time Usage

### 1. Customize Your App (Optional)
- Click **⚙️ Settings** button (top-right)
- Change app title, theme color, or upload logo
- Click **💾 Save Settings**

### 2. Add Your First Student
- Fill the form: Name, Age, Class
- Click **➕ Add Student**
- See the student appear in the table!

### 3. Manage Students
- **Edit**: Click ✏️ button → modify → save
- **Delete**: Click 🗑️ button → confirm

---

## 🔄 Restart After Computer Reboot

Just repeat Steps 2 and 3:

**Terminal 1:**
```powershell
cd D:\Projects\CursorAI\sklz\backend
node index.js
```

**Terminal 2:**
```powershell
cd D:\Projects\CursorAI\sklz\frontend
npm run dev
```

---

## 🛑 Stop the Servers

Press `Ctrl + C` in each terminal

---

## 📍 Quick Links

| Service | URL |
|---------|-----|
| **Main App** | http://localhost:3000 |
| **Backend API** | http://localhost:4000 |
| **Students API** | http://localhost:4000/students |
| **Settings API** | http://localhost:4000/settings |

---

## 🆘 Common Issues

### Issue: "Port 3000 already in use"

**Solution:**
```powershell
# Kill process on port 3000
netstat -ano | findstr :3000
# Note the PID number, then:
taskkill /PID <PID> /F
```

### Issue: "Port 4000 already in use"

**Solution:**
```powershell
# Kill process on port 4000
netstat -ano | findstr :4000
# Note the PID number, then:
taskkill /PID <PID> /F
```

### Issue: Frontend shows blank page

**Check:**
1. Is backend running? (Check Terminal 1)
2. Is it on port 4000? (Check Terminal 1 output)
3. Try refreshing browser (F5)

### Issue: Database errors

**Reset everything:**
```powershell
cd D:\Projects\CursorAI\sklz\backend
del dev.db
npx prisma migrate dev --name reset
node index.js
```

---

## 💡 Pro Tips

### Keep Terminals Open
Don't close the terminal windows while using the app!

### Check Console
Press `F12` in Chrome to see any frontend errors

### Data Persistence
All student data is saved in `backend/dev.db` - it persists even after restart!

---

## 🎉 That's It!

You're ready to use SKLZ! 

**For more details, see `README.md`**

---

**Need Help?**
1. Check error messages in terminals
2. Press F12 in browser → Console tab
3. Review README.md for detailed troubleshooting

