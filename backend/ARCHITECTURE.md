# Backend Architecture

## Overview
The SKLZ backend is built with **Express.js** and follows a modular, organized structure for maintainability and scalability.

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite
- **ORM**: Prisma
- **File Upload**: Multer
- **CORS**: Express CORS middleware

---

## Folder Structure

```
backend/
├── config/
│   └── constants.js          # Application constants (PORT, defaults)
├── middleware/
│   └── upload.js             # Multer configuration for file uploads
├── routes/
│   ├── students.js           # Student CRUD routes
│   ├── staffs.js             # Staff CRUD routes
│   ├── settings.js           # Settings routes
│   └── upload.js             # File upload routes
├── prisma/
│   ├── schema.prisma         # Database schema
│   ├── dev.db                # SQLite database file
│   └── migrations/           # Database migrations
├── uploads/                  # Uploaded files (logos)
├── index.js                  # Main application entry point
├── package.json              # Dependencies
└── README.md                 # Backend documentation
```

---

## Architecture Pattern

### **Modular Route-Based Design**

Each module has its own route file:
- **Separation of Concerns**: Routes, logic, and configuration are separated
- **Scalability**: Easy to add new modules
- **Maintainability**: Changes to one module don't affect others
- **Testability**: Each route can be tested independently

---

## File Descriptions

### **1. `index.js` (Entry Point)**
- Initializes Express app
- Connects middleware (CORS, JSON parser)
- Mounts route modules
- Starts server on configured PORT
- Displays API endpoint summary on startup

**Key Features:**
```javascript
// Import routes as functions
const studentsRoutes = require("./routes/students");

// Mount with dependency injection (Prisma instance)
app.use("/students", studentsRoutes(prisma));
```

### **2. `config/constants.js`**
Centralized configuration:
- `PORT`: Server port (default 4000)
- `DEFAULT_SETTINGS`: Default app settings

**Usage:**
```javascript
const { PORT, DEFAULT_SETTINGS } = require("./config/constants");
```

### **3. `middleware/upload.js`**
Multer configuration for file uploads:
- Creates `uploads/` directory if it doesn't exist
- Configures storage (destination, unique filename)
- File validation (5MB limit, image types only)
- Exports configured multer instance and uploads directory

**Supported Formats:** JPEG, JPG, PNG, GIF, SVG, WebP

### **4. `routes/*.js` (Route Modules)**

Each route file exports a function that:
1. Receives dependencies (Prisma or Multer)
2. Creates Express Router
3. Defines route handlers with error handling
4. Returns configured router

**Pattern:**
```javascript
module.exports = (prisma) => {
  const router = express.Router();
  
  router.get("/", async (req, res) => {
    try {
      // Logic
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  
  return router;
};
```

---

## API Endpoints

### **Students** (`/students`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/students` | Get all students |
| POST | `/students` | Create new student |
| PUT | `/students/:id` | Update student by ID |
| DELETE | `/students/:id` | Delete student by ID |

**Request Body (POST/PUT):**
```json
{
  "name": "John Doe",
  "age": 15,
  "className": "10A"
}
```

### **Staffs** (`/staffs`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/staffs` | Get all staff members |
| POST | `/staffs` | Create new staff |
| PUT | `/staffs/:id` | Update staff by ID |
| DELETE | `/staffs/:id` | Delete staff by ID |

**Request Body (POST/PUT):**
```json
{
  "name": "Jane Smith",
  "designation": "Teacher",
  "department": "Mathematics"
}
```

### **Settings** (`/settings`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/settings` | Get application settings |
| PUT | `/settings` | Update settings |

**Request Body (PUT):**
```json
{
  "appTitle": "My School",
  "slogan": "Excellence in Education",
  "themeColor": "#667eea",
  "logoUrl": "http://localhost:4000/uploads/logo-123.png"
}
```

### **Upload** (`/upload`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/upload/logo` | Upload logo file |

**Request:** `multipart/form-data` with `logo` field

**Response:**
```json
{
  "logoUrl": "http://localhost:4000/uploads/logo-1234567890-123456789.png"
}
```

### **Health Check** (`/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API status check |

**Response:**
```json
{
  "status": "OK",
  "message": "SKLZ Backend API",
  "version": "1.0.0"
}
```

---

## Error Handling

All routes include try-catch blocks:
```javascript
try {
  // Logic
  res.json(data);
} catch (error) {
  res.status(500).json({ error: error.message });
}
```

**Error Response Format:**
```json
{
  "error": "Error message details"
}
```

---

## Database (Prisma)

### **Models**
- `Student`: Student records
- `Staffs`: Staff member records
- `Settings`: Application settings
- `School`: School information

### **Connection**
```javascript
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
```

### **Migration Commands**
```bash
# Generate Prisma Client
npx prisma generate

# Create new migration
npx prisma migrate dev --name migration_name

# Apply migrations
npx prisma migrate deploy
```

---

## Dependency Injection

Routes receive dependencies as function parameters:

```javascript
// In index.js
app.use("/students", studentsRoutes(prisma));
app.use("/upload", uploadRoutes(upload));

// In routes/students.js
module.exports = (prisma) => {
  // Use prisma instance
};
```

**Benefits:**
- Testable (can inject mocks)
- Flexible (can swap implementations)
- Clear dependencies

---

## Adding New Routes

### **Step 1: Create Route File**
```javascript
// routes/newmodule.js
const express = require("express");
const router = express.Router();

module.exports = (prisma) => {
  router.get("/", async (req, res) => {
    try {
      // Your logic
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  
  return router;
};
```

### **Step 2: Import in `index.js`**
```javascript
const newModuleRoutes = require("./routes/newmodule");
```

### **Step 3: Mount Route**
```javascript
app.use("/newmodule", newModuleRoutes(prisma));
```

---

## Best Practices

### ✅ **DO:**
- Use try-catch in all async routes
- Return proper HTTP status codes
- Validate input data
- Use Prisma for database operations
- Keep routes focused (single responsibility)
- Export route as a function with dependencies

### ❌ **DON'T:**
- Put business logic in `index.js`
- Forget error handling
- Hardcode configuration values
- Mix concerns in route files
- Use `var` (use `const`/`let`)

---

## Environment Variables

Create `.env` file in backend root:
```env
DATABASE_URL="file:./dev.db"
PORT=4000
```

---

## Running the Backend

### **Development:**
```bash
cd backend
node index.js
```

### **With Nodemon (auto-restart):**
```bash
npm install -g nodemon
nodemon index.js
```

---

## Testing

### **Manual Testing:**
Use tools like:
- **Postman**: GUI for API testing
- **cURL**: Command-line testing
- **Thunder Client**: VS Code extension

### **Example cURL:**
```bash
# Get all students
curl http://localhost:4000/students

# Create student
curl -X POST http://localhost:4000/students \
  -H "Content-Type: application/json" \
  -d '{"name":"John","age":15,"className":"10A"}'
```

---

## Future Enhancements

- [ ] Add authentication (JWT)
- [ ] Add input validation middleware (Joi/Zod)
- [ ] Add logging (Winston/Morgan)
- [ ] Add rate limiting
- [ ] Add unit tests (Jest)
- [ ] Add API documentation (Swagger)
- [ ] Add database seeding
- [ ] Environment-based configuration
- [ ] Add health check for database
- [ ] Add request validation middleware

---

## Troubleshooting

### **Port Already in Use:**
```bash
# Windows
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:4000 | xargs kill -9
```

### **Prisma Client Not Found:**
```bash
npx prisma generate
```

### **Database Issues:**
```bash
# Reset database
npx prisma migrate reset

# View database
npx prisma studio
```

---

## Security Considerations

- **CORS**: Currently allows all origins (configure for production)
- **File Upload**: Limited to 5MB, image types only
- **Input Validation**: Add validation middleware
- **SQL Injection**: Protected by Prisma ORM
- **Environment Variables**: Use `.env` for sensitive data

---

## Performance Tips

- Use Prisma's select to fetch only needed fields
- Add database indexes for frequently queried fields
- Implement pagination for large datasets
- Use Prisma's connection pooling
- Consider caching for frequently accessed data

---

**Version:** 1.0.0  
**Last Updated:** 2025

