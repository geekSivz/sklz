# SKLZ Backend

## Overview
Modular Node.js + Express + Prisma + SQLite backend for the SKLZ school management system.

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database
```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 3. Run Server
```bash
node index.js
```

Server will run on `http://localhost:4000` with endpoint summary displayed.

---

## 📁 Folder Structure

```
backend/
├── config/              # Configuration files
│   └── constants.js     # App constants
├── middleware/          # Express middleware
│   └── upload.js        # Multer file upload config
├── routes/              # API route modules
│   ├── students.js      # Student routes
│   ├── staffs.js        # Staff routes
│   ├── settings.js      # Settings routes
│   └── upload.js        # Upload routes
├── prisma/              # Database
│   └── schema.prisma    # Database schema
├── uploads/             # Uploaded files
└── index.js             # Main entry point
```

---

## 🚀 API Endpoints

### **Health Check**
- `GET /` - API status

### **Students** (`/students`)
- `GET /students` - Get all students
- `POST /students` - Create student
- `PUT /students/:id` - Update student
- `DELETE /students/:id` - Delete student

### **Staffs** (`/staffs`)
- `GET /staffs` - Get all staff
- `POST /staffs` - Create staff
- `PUT /staffs/:id` - Update staff
- `DELETE /staffs/:id` - Delete staff

### **Settings** (`/settings`)
- `GET /settings` - Get settings
- `PUT /settings` - Update settings

### **Upload** (`/upload`)
- `POST /upload/logo` - Upload logo file (multipart/form-data)

---

## 🛠️ Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite
- **ORM**: Prisma
- **File Upload**: Multer
- **CORS**: Enabled for all origins

---

## 📖 Architecture

### **Modular Design**
Each feature has its own route module:
- **Students**: `routes/students.js`
- **Staffs**: `routes/staffs.js`
- **Settings**: `routes/settings.js`
- **Upload**: `routes/upload.js`

### **Dependency Injection**
Routes receive dependencies as parameters:
```javascript
// routes/students.js exports function
module.exports = (prisma) => {
  const router = express.Router();
  // ... route definitions
  return router;
};

// index.js imports and mounts
const studentsRoutes = require("./routes/students");
app.use("/students", studentsRoutes(prisma));
```

### **Error Handling**
All routes include try-catch blocks with 500 status on errors.

---

## 🗃️ Database

### **Schema**
- `Student` - Student records
- `Staffs` - Staff members
- `Settings` - App configuration
- `School` - School info

### **Commands**
```bash
# Generate Prisma Client
npx prisma generate

# Create migration
npx prisma migrate dev --name migration_name

# Reset database
npx prisma migrate reset

# View database
npx prisma studio
```

---

## 📚 Documentation
See **[ARCHITECTURE.md](./ARCHITECTURE.md)** for detailed documentation:
- Complete API reference
- Architecture patterns
- Adding new routes
- Best practices
- Troubleshooting

---

## 🧪 Testing

### **Manual Testing**
```bash
# Health check
curl http://localhost:4000

# Get students
curl http://localhost:4000/students

# Create student
curl -X POST http://localhost:4000/students \
  -H "Content-Type: application/json" \
  -d '{"name":"John","age":15,"className":"10A"}'
```

---

## 🔧 Configuration

### **Port**
Default: `4000` (configurable in `config/constants.js`)

### **File Upload**
- Max size: 5MB
- Allowed: JPEG, JPG, PNG, GIF, SVG, WebP
- Directory: `uploads/`

---

## 🚨 Troubleshooting

### **Port in use:**
```bash
# Windows
netstat -ano | findstr :4000
taskkill /PID <PID> /F
```

### **Prisma errors:**
```bash
npx prisma generate
npx prisma migrate dev
```

---

**Version:** 1.0.0  
**License:** MIT
