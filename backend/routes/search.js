const express = require("express");
const router = express.Router();

module.exports = (prisma) => {
  // Unified search endpoint
  router.get("/", async (req, res) => {
    try {
      const { query, table, fields, limit = 10 } = req.query;

      // Validate required parameters
      if (!query || !table) {
        return res.status(400).json({ 
          error: "Missing required parameters: query and table" 
        });
      }

      // Validate table name to prevent SQL injection
      const allowedTables = ["student", "staffs", "user"];
      if (!allowedTables.includes(table.toLowerCase())) {
        return res.status(400).json({ 
          error: `Invalid table. Allowed tables: ${allowedTables.join(", ")}` 
        });
      }

      // Parse search fields (comma-separated)
      const searchFields = fields ? fields.split(",") : [];
      
      // Build search query based on table
      let results = [];
      const searchTerm = query.trim().toLowerCase();

      switch (table.toLowerCase()) {
        case "student":
          results = await searchStudents(prisma, searchTerm, searchFields, parseInt(limit));
          break;
        case "staffs":
          results = await searchStaffs(prisma, searchTerm, searchFields, parseInt(limit));
          break;
        case "user":
          results = await searchUsers(prisma, searchTerm, searchFields, parseInt(limit));
          break;
        default:
          return res.status(400).json({ error: "Invalid table" });
      }

      res.json({
        success: true,
        table,
        query: searchTerm,
        count: results.length,
        results
      });
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};

// Search students
async function searchStudents(prisma, searchTerm, fields, limit) {
  const searchFields = fields.length > 0 ? fields : ["name", "class"];
  
  const whereConditions = {
    OR: searchFields.map(field => ({
      [field]: {
        contains: searchTerm,
        mode: "insensitive"
      }
    }))
  };

  const students = await prisma.student.findMany({
    where: whereConditions,
    select: {
      id: true,
      name: true,
      age: true,
      class: true
    },
    take: limit,
    orderBy: {
      name: "asc"
    }
  });

  return students;
}

// Search staff
async function searchStaffs(prisma, searchTerm, fields, limit) {
  const searchFields = fields.length > 0 ? fields : ["name", "designation"];
  
  const whereConditions = {
    OR: searchFields.map(field => ({
      [field]: {
        contains: searchTerm,
        mode: "insensitive"
      }
    }))
  };

  const staffs = await prisma.staffs.findMany({
    where: whereConditions,
    select: {
      id: true,
      name: true,
      designation: true,
      department: true
    },
    take: limit,
    orderBy: {
      name: "asc"
    }
  });

  return staffs;
}

// Search users
async function searchUsers(prisma, searchTerm, fields, limit) {
  const searchFields = fields.length > 0 ? fields : ["fullName", "username"];
  
  const whereConditions = {
    OR: searchFields.map(field => ({
      [field]: {
        contains: searchTerm,
        mode: "insensitive"
      }
    }))
  };

  const users = await prisma.user.findMany({
    where: whereConditions,
    select: {
      id: true,
      username: true,
      fullName: true,
      email: true,
      role: true,
      isActive: true,
      canDelete: true,
      // password excluded for security
    },
    take: limit,
    orderBy: {
      fullName: "asc"
    }
  });

  return users;
}

