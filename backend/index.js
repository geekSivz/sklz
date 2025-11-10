const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const { PORT } = require("./config/constants");
const { upload, uploadsDir } = require("./middleware/upload");

// Import routes
const authRoutes = require("./routes/auth");
const usersRoutes = require("./routes/users");
const studentsRoutes = require("./routes/students");
const staffsRoutes = require("./routes/staffs");
const settingsRoutes = require("./routes/settings");
const uploadRoutes = require("./routes/upload");
const searchRoutes = require("./routes/search");
const approvalsRoutes = require("./routes/approvals");
const resetRoutes = require("./routes/reset");
const lookupsRoutes = require("./routes/lookups");
const attendanceRoutes = require("./routes/attendance");
const timetableRoutes = require("./routes/timetable");

// Initialize
const prisma = new PrismaClient();
const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use("/uploads", express.static(uploadsDir));

// API Routes
app.use("/auth", authRoutes(prisma));
app.use("/users", usersRoutes(prisma));
app.use("/students", studentsRoutes(prisma));
app.use("/staffs", staffsRoutes(prisma));
app.use("/settings", settingsRoutes(prisma));
app.use("/upload", uploadRoutes(upload));
app.use("/search", searchRoutes(prisma));
app.use("/approvals", approvalsRoutes(prisma));
app.use("/reset", resetRoutes(prisma));
console.log("[INFO] Registering lookups routes...");
app.use("/lookups", lookupsRoutes(prisma));
console.log("[INFO] Lookups routes registered at /lookups");
app.use("/attendance", attendanceRoutes(prisma));
app.use("/timetable", timetableRoutes(prisma));

// Health check
app.get("/", (req, res) => {
  res.json({ 
    status: "OK", 
    message: "SKLZ Backend API",
    version: "1.0.0",
    lookupsRegistered: true,
    timestamp: new Date().toISOString()
  });
});

// Test endpoint to verify lookups work
app.get("/test-lookups", (req, res) => {
  res.json({ 
    message: "Lookups routes should work!",
    endpoints: [
      "/lookups/designations",
      "/lookups/departments", 
      "/lookups/standards",
      "/lookups/sections"
    ]
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`[SUCCESS] Backend server running on http://localhost:${PORT}`);
  console.log(`[INFO] API endpoints available:`);
  console.log(`  - POST   http://localhost:${PORT}/auth/login`);
  console.log(`  - POST   http://localhost:${PORT}/auth/logout`);
  console.log(`  - GET    http://localhost:${PORT}/search?query=...&table=...&fields=...`);
  console.log(`  - GET    http://localhost:${PORT}/users`);
  console.log(`  - POST   http://localhost:${PORT}/users`);
  console.log(`  - PUT    http://localhost:${PORT}/users/:id`);
  console.log(`  - DELETE http://localhost:${PORT}/users/:id`);
  console.log(`  - GET    http://localhost:${PORT}/students`);
  console.log(`  - POST   http://localhost:${PORT}/students`);
  console.log(`  - PUT    http://localhost:${PORT}/students/:id`);
  console.log(`  - DELETE http://localhost:${PORT}/students/:id`);
  console.log(`  - GET    http://localhost:${PORT}/staffs`);
  console.log(`  - POST   http://localhost:${PORT}/staffs`);
  console.log(`  - PUT    http://localhost:${PORT}/staffs/:id`);
  console.log(`  - DELETE http://localhost:${PORT}/staffs/:id`);
  console.log(`  - GET    http://localhost:${PORT}/settings`);
  console.log(`  - PUT    http://localhost:${PORT}/settings`);
  console.log(`  - POST   http://localhost:${PORT}/upload/logo`);
  console.log(`  - GET    http://localhost:${PORT}/lookups/designations`);
  console.log(`  - GET    http://localhost:${PORT}/lookups/departments`);
  console.log(`  - GET    http://localhost:${PORT}/lookups/standards`);
  console.log(`  - GET    http://localhost:${PORT}/lookups/sections`);
  console.log(`  - POST   http://localhost:${PORT}/reset (SUPER ADMIN ONLY - Resets all tables)`);
});
