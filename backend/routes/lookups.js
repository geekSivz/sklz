const express = require("express");

module.exports = (prisma) => {
  const router = express.Router();
  
  console.log("[INFO] Lookups routes loaded successfully");

  // ========================================
  // DESIGNATIONS CRUD
  // ========================================

  // GET all designations
  router.get("/designations", async (req, res) => {
    try {
      const designations = await prisma.designation.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { staffs: true }
          }
        }
      });
      res.json(designations);
    } catch (error) {
      console.error("Error fetching designations:", error);
      res.status(500).json({ error: "Failed to fetch designations" });
    }
  });

  // POST create designation
  router.post("/designations", async (req, res) => {
    try {
      const { name } = req.body;
      
      if (!name || !name.trim()) {
        return res.status(400).json({ error: "Designation name is required" });
      }

      const designation = await prisma.designation.create({
        data: { name: name.trim() }
      });
      
      res.status(201).json(designation);
    } catch (error) {
      console.error("Error creating designation:", error);
      if (error.code === "P2002") {
        return res.status(400).json({ error: "Designation already exists" });
      }
      res.status(500).json({ error: "Failed to create designation" });
    }
  });

  // PUT update designation
  router.put("/designations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { name } = req.body;
      
      if (!name || !name.trim()) {
        return res.status(400).json({ error: "Designation name is required" });
      }

      const designation = await prisma.designation.update({
        where: { id: parseInt(id) },
        data: { name: name.trim() }
      });
      
      res.json(designation);
    } catch (error) {
      console.error("Error updating designation:", error);
      if (error.code === "P2002") {
        return res.status(400).json({ error: "Designation already exists" });
      }
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Designation not found" });
      }
      res.status(500).json({ error: "Failed to update designation" });
    }
  });

  // DELETE designation
  router.delete("/designations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if designation is being used
      const count = await prisma.staffs.count({
        where: { designationId: parseInt(id) }
      });
      
      if (count > 0) {
        return res.status(400).json({ 
          error: `Cannot delete designation. It is being used by ${count} staff member(s)` 
        });
      }

      await prisma.designation.delete({
        where: { id: parseInt(id) }
      });
      
      res.json({ message: "Designation deleted successfully" });
    } catch (error) {
      console.error("Error deleting designation:", error);
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Designation not found" });
      }
      res.status(500).json({ error: "Failed to delete designation" });
    }
  });

  // ========================================
  // DEPARTMENTS CRUD
  // ========================================

  // GET all departments
  router.get("/departments", async (req, res) => {
    try {
      const departments = await prisma.department.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { staffs: true }
          }
        }
      });
      res.json(departments);
    } catch (error) {
      console.error("Error fetching departments:", error);
      res.status(500).json({ error: "Failed to fetch departments" });
    }
  });

  // POST create department
  router.post("/departments", async (req, res) => {
    try {
      const { name } = req.body;
      
      if (!name || !name.trim()) {
        return res.status(400).json({ error: "Department name is required" });
      }

      const department = await prisma.department.create({
        data: { name: name.trim() }
      });
      
      res.status(201).json(department);
    } catch (error) {
      console.error("Error creating department:", error);
      if (error.code === "P2002") {
        return res.status(400).json({ error: "Department already exists" });
      }
      res.status(500).json({ error: "Failed to create department" });
    }
  });

  // PUT update department
  router.put("/departments/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { name } = req.body;
      
      if (!name || !name.trim()) {
        return res.status(400).json({ error: "Department name is required" });
      }

      const department = await prisma.department.update({
        where: { id: parseInt(id) },
        data: { name: name.trim() }
      });
      
      res.json(department);
    } catch (error) {
      console.error("Error updating department:", error);
      if (error.code === "P2002") {
        return res.status(400).json({ error: "Department already exists" });
      }
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Department not found" });
      }
      res.status(500).json({ error: "Failed to update department" });
    }
  });

  // DELETE department
  router.delete("/departments/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if department is being used
      const count = await prisma.staffs.count({
        where: { departmentId: parseInt(id) }
      });
      
      if (count > 0) {
        return res.status(400).json({ 
          error: `Cannot delete department. It is being used by ${count} staff member(s)` 
        });
      }

      await prisma.department.delete({
        where: { id: parseInt(id) }
      });
      
      res.json({ message: "Department deleted successfully" });
    } catch (error) {
      console.error("Error deleting department:", error);
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Department not found" });
      }
      res.status(500).json({ error: "Failed to delete department" });
    }
  });

  // ========================================
  // STANDARDS (CLASSES) CRUD
  // ========================================

  // GET all standards
  router.get("/standards", async (req, res) => {
    try {
      const standards = await prisma.standard.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { students: true }
          }
        }
      });
      res.json(standards);
    } catch (error) {
      console.error("Error fetching standards:", error);
      res.status(500).json({ error: "Failed to fetch standards" });
    }
  });

  // POST create standard
  router.post("/standards", async (req, res) => {
    try {
      const { name } = req.body;
      
      if (!name || !name.trim()) {
        return res.status(400).json({ error: "Standard name is required" });
      }

      const standard = await prisma.standard.create({
        data: { name: name.trim() }
      });
      
      res.status(201).json(standard);
    } catch (error) {
      console.error("Error creating standard:", error);
      if (error.code === "P2002") {
        return res.status(400).json({ error: "Standard already exists" });
      }
      res.status(500).json({ error: "Failed to create standard" });
    }
  });

  // PUT update standard
  router.put("/standards/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { name } = req.body;
      
      if (!name || !name.trim()) {
        return res.status(400).json({ error: "Standard name is required" });
      }

      const standard = await prisma.standard.update({
        where: { id: parseInt(id) },
        data: { name: name.trim() }
      });
      
      res.json(standard);
    } catch (error) {
      console.error("Error updating standard:", error);
      if (error.code === "P2002") {
        return res.status(400).json({ error: "Standard already exists" });
      }
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Standard not found" });
      }
      res.status(500).json({ error: "Failed to update standard" });
    }
  });

  // DELETE standard
  router.delete("/standards/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if standard is being used
      const count = await prisma.student.count({
        where: { standardId: parseInt(id) }
      });
      
      if (count > 0) {
        return res.status(400).json({ 
          error: `Cannot delete standard. It is being used by ${count} student(s)` 
        });
      }

      await prisma.standard.delete({
        where: { id: parseInt(id) }
      });
      
      res.json({ message: "Standard deleted successfully" });
    } catch (error) {
      console.error("Error deleting standard:", error);
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Standard not found" });
      }
      res.status(500).json({ error: "Failed to delete standard" });
    }
  });

  // ========================================
  // SECTIONS CRUD
  // ========================================

  // GET all sections
  router.get("/sections", async (req, res) => {
    try {
      const sections = await prisma.section.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { students: true }
          }
        }
      });
      res.json(sections);
    } catch (error) {
      console.error("Error fetching sections:", error);
      res.status(500).json({ error: "Failed to fetch sections" });
    }
  });

  // POST create section
  router.post("/sections", async (req, res) => {
    try {
      const { name } = req.body;
      
      if (!name || !name.trim()) {
        return res.status(400).json({ error: "Section name is required" });
      }

      const section = await prisma.section.create({
        data: { name: name.trim() }
      });
      
      res.status(201).json(section);
    } catch (error) {
      console.error("Error creating section:", error);
      if (error.code === "P2002") {
        return res.status(400).json({ error: "Section already exists" });
      }
      res.status(500).json({ error: "Failed to create section" });
    }
  });

  // PUT update section
  router.put("/sections/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { name } = req.body;
      
      if (!name || !name.trim()) {
        return res.status(400).json({ error: "Section name is required" });
      }

      const section = await prisma.section.update({
        where: { id: parseInt(id) },
        data: { name: name.trim() }
      });
      
      res.json(section);
    } catch (error) {
      console.error("Error updating section:", error);
      if (error.code === "P2002") {
        return res.status(400).json({ error: "Section already exists" });
      }
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Section not found" });
      }
      res.status(500).json({ error: "Failed to update section" });
    }
  });

  // DELETE section
  router.delete("/sections/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if section is being used
      const count = await prisma.student.count({
        where: { sectionId: parseInt(id) }
      });
      
      if (count > 0) {
        return res.status(400).json({ 
          error: `Cannot delete section. It is being used by ${count} student(s)` 
        });
      }

      await prisma.section.delete({
        where: { id: parseInt(id) }
      });
      
      res.json({ message: "Section deleted successfully" });
    } catch (error) {
      console.error("Error deleting section:", error);
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Section not found" });
      }
      res.status(500).json({ error: "Failed to delete section" });
    }
  });

  return router;
};
