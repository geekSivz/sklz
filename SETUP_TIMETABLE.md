# 🚀 Timetable System - Quick Setup & Test Guide

## ⚡ Quick Setup (3 Steps)

### Step 1: Restart Backend (REQUIRED!)
```powershell
cd sklz/backend
# Press Ctrl+C if running
npm start
```

**Wait for:**
```
[SUCCESS] Backend server running on http://localhost:4000
```

### Step 2: Add Sample Timetable Data

**Using Browser/Postman:**

1. **Add Monday Mathematics Class**
```http
POST http://localhost:4000/timetable
Content-Type: application/json

{
  "standardId": 1,
  "sectionId": 1,
  "dayOfWeek": "Monday",
  "subject": "Mathematics",
  "startTime": "09:00",
  "endTime": "10:00",
  "staffId": 1
}
```

2. **Add Monday English Class**
```http
POST http://localhost:4000/timetable
Content-Type: application/json

{
  "standardId": 1,
  "sectionId": 1,
  "dayOfWeek": "Monday",
  "subject": "English",
  "startTime": "10:00",
  "endTime": "11:00",
  "staffId": 2
}
```

3. **Add Monday Science Class**
```http
POST http://localhost:4000/timetable
Content-Type: application/json

{
  "standardId": 1,
  "sectionId": 1,
  "dayOfWeek": "Monday",
  "subject": "Science",
  "startTime": "11:15",
  "endTime": "12:15",
  "staffId": 3
}
```

**OR Use Prisma Studio:**
```powershell
cd sklz/backend
npx prisma studio
```
- Opens in browser
- Go to "Timetable" table
- Click "Add record"
- Fill in fields
- Save

### Step 3: Test as Student
```
1. Refresh browser (F5)
2. Login as student
3. See enhanced dashboard with:
   - Date navigator
   - Attendance for selected date
   - Class schedule
```

---

## 📋 Complete Monday Schedule Template

Copy-paste these into Postman/Thunder Client:

### Class 10, Section A - Monday

```json
[
  {
    "standardId": 1,
    "sectionId": 1,
    "dayOfWeek": "Monday",
    "subject": "Mathematics",
    "startTime": "09:00",
    "endTime": "10:00",
    "staffId": 1
  },
  {
    "standardId": 1,
    "sectionId": 1,
    "dayOfWeek": "Monday",
    "subject": "English",
    "startTime": "10:00",
    "endTime": "11:00",
    "staffId": 2
  },
  {
    "standardId": 1,
    "sectionId": 1,
    "dayOfWeek": "Monday",
    "subject": "Science",
    "startTime": "11:15",
    "endTime": "12:15",
    "staffId": 3
  },
  {
    "standardId": 1,
    "sectionId": 1,
    "dayOfWeek": "Monday",
    "subject": "History",
    "startTime": "13:00",
    "endTime": "14:00",
    "staffId": 4
  },
  {
    "standardId": 1,
    "sectionId": 1,
    "dayOfWeek": "Monday",
    "subject": "Physical Education",
    "startTime": "14:00",
    "endTime": "15:00",
    "staffId": 5
  }
]
```

Send each object as separate POST request to:
`http://localhost:4000/timetable`

---

## 🧪 Testing Guide (5 minutes)

### Test 1: View Enhanced Dashboard
```
1. Login as student
2. Dashboard loads

Expected:
✅ See welcome banner
✅ See date navigator (← Today →)
✅ See attendance card
✅ See class schedule section
```

### Test 2: Date Navigation
```
1. Click "←" (Previous Day)
   - Date changes to yesterday
   - Data refreshes

2. Click "→" (Next Day)
   - Date changes to tomorrow
   - Data refreshes

3. Click "Go to Today"
   - Jumps back to current date

Expected:
✅ Date updates smoothly
✅ Data loads for each date
✅ No errors in console
```

### Test 3: View Class Schedule
```
1. Navigate to Monday (today or using arrows)
2. Scroll to "Class Schedule" section

Expected:
✅ See list of classes
✅ Each class shows:
   - Time slots (09:00 to 10:00)
   - Subject name (Mathematics)
   - Teacher name (if assigned)
   - Subject badge
✅ Classes ordered by time
```

### Test 4: Weekend View
```
1. Navigate to Saturday or Sunday

Expected:
✅ Message: "No classes scheduled for weekends"
✅ Empty state with calendar icon
✅ Clean display
```

### Test 5: View Attendance
```
1. Mark attendance for student (as teacher)
2. Login as that student
3. Navigate to the marked date

Expected:
✅ Attendance status shows (Present/Absent/etc.)
✅ Color-coded display
✅ Shows who marked it
✅ Shows any notes
```

---

## 📊 What standardId/sectionId to Use?

### Check Your Database

**Option 1: Prisma Studio**
```powershell
cd sklz/backend
npx prisma studio
```
- Go to "Standard" table → Note IDs
- Go to "Section" table → Note IDs
- Go to "Staffs" table → Note IDs

**Option 2: API**
```http
GET http://localhost:4000/lookups/standards
GET http://localhost:4000/lookups/sections
GET http://localhost:4000/staffs
```

### Example:
```
If your data shows:
- Standard: id=1, name="Class 10"
- Section: id=1, name="A"
- Staff: id=1, name="Mr. Smith"

Use in timetable:
{
  "standardId": 1,    ← Use this
  "sectionId": 1,     ← Use this
  "staffId": 1        ← Use this (optional)
}
```

---

## 🎯 Expected Result

After setup, student dashboard will show:

```
┌──────────────────────────────────────┐
│  Welcome, Alice Johnson!             │
│  Class 10 - Section A                │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│  ← Monday, November 11, 2025 →       │
│         [Go to Today]                │
└──────────────────────────────────────┘

┌────────────────┐  ┌──────────────────┐
│  Attendance    │  │  Your Info       │
│  ✓ Present     │  │  Student ID      │
│                │  │  Name, Age, etc. │
└────────────────┘  └──────────────────┘

┌──────────────────────────────────────┐
│  Class Schedule (Monday)             │
│                                      │
│  09:00 - 10:00  Mathematics          │
│  Teacher: Mr. Smith                  │
│                                      │
│  10:00 - 11:00  English              │
│  Teacher: Ms. Johnson                │
│                                      │
│  11:15 - 12:15  Science              │
│  Teacher: Dr. Brown                  │
└──────────────────────────────────────┘
```

---

## 🐛 Troubleshooting

### Issue: No classes showing
**Check:**
1. Did you add timetable entries?
2. Is `dayOfWeek` correct? ("Monday" not "monday")
3. Does `standardId` match student's class?
4. Did you restart backend?

**Solution:**
```powershell
# Check if data exists
curl http://localhost:4000/timetable?standardId=1&dayOfWeek=Monday
```

### Issue: Date navigation not working
**Solution:**
```
F5 to refresh browser
Clear cache: Ctrl+Shift+R
```

### Issue: Attendance not showing
**Check:**
1. Is attendance marked for that date?
2. Is date formatted correctly?

**Solution:**
```
Mark attendance as teacher first
Then check as student
```

### Issue: Backend error
**Check logs:**
```powershell
cd sklz/backend
npm start
# Watch for errors
```

---

## 📝 Quick Add Script

**PowerShell Script to Add Week Schedule:**

```powershell
$days = @("Monday", "Tuesday", "Wednesday", "Thursday", "Friday")
$subjects = @(
    @{subject="Mathematics"; start="09:00"; end="10:00"; staff=1},
    @{subject="English"; start="10:00"; end="11:00"; staff=2},
    @{subject="Science"; start="11:15"; end="12:15"; staff=3}
)

foreach ($day in $days) {
    foreach ($sub in $subjects) {
        $body = @{
            standardId = 1
            sectionId = 1
            dayOfWeek = $day
            subject = $sub.subject
            startTime = $sub.start
            endTime = $sub.end
            staffId = $sub.staff
        } | ConvertTo-Json

        Invoke-RestMethod -Uri "http://localhost:4000/timetable" `
            -Method Post `
            -Body $body `
            -ContentType "application/json"
        
        Write-Host "Added $($sub.subject) for $day"
    }
}
```

Save as `add-timetable.ps1` and run:
```powershell
.\add-timetable.ps1
```

---

## ✅ Checklist

Before testing:
- [ ] Backend restarted
- [ ] Timetable entries added
- [ ] Student profile has standardId/sectionId
- [ ] Browser cache cleared
- [ ] Logged in as student

During test:
- [ ] Dashboard loads
- [ ] Date navigation works
- [ ] Class schedule displays
- [ ] Attendance shows (if marked)
- [ ] No console errors

---

## 🎉 You're Ready!

After setup:
1. ✅ Students can navigate dates
2. ✅ Students see daily schedule
3. ✅ Students check attendance history
4. ✅ Beautiful UI with smooth navigation
5. ✅ Everything works!

**Start testing and enjoy the enhanced dashboard!** 🚀

---

**Questions?** Read `STUDENT_DASHBOARD_AND_TIMETABLE.md` for full details.  
**Issues?** Check troubleshooting section above.  
**Ready?** Restart backend and test! 🎊

