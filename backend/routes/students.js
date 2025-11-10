const express = require("express");
const bcrypt = require("bcryptjs");
const { generateUsername, generateDefaultPassword, generateEmail } = require("../utils/userGenerator");
const router = express.Router();

module.exports = (prisma) => {
  // Get all students
  router.get("/", async (req, res) => {
    try {
      const { userId } = req.query; // Optional: Filter by teacher's userId
      
      let whereCondition = {};
      
      // If userId is provided, filter students by teacher's assigned classes
      if (userId) {
        // Find staff profile linked to this userId
        const staffProfile = await prisma.staffs.findFirst({
          where: { userId: Number(userId) },
          include: {
            assignedClasses: {
              select: {
                standardId: true
              }
            }
          }
        });
        
        if (staffProfile && staffProfile.assignedClasses.length > 0) {
          // Filter students by assigned classes
          const assignedStandardIds = staffProfile.assignedClasses.map(ac => ac.standardId);
          whereCondition = {
            standardId: {
              in: assignedStandardIds
            }
          };
        } else {
          // Staff has no assigned classes, return empty array
          return res.json([]);
        }
      }
      
      const students = await prisma.student.findMany({
        where: whereCondition,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              isActive: true
            }
          },
          standard: {
            select: {
              id: true,
              name: true
            }
          },
          section: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });
      res.json(students);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Add student
  router.post("/", async (req, res) => {
    try {
      const { name, age, className, standardId, sectionId, createUserAccount, username: customUsername, password: customPassword } = req.body;
      
      // Create student first
      const newStudent = await prisma.student.create({
        data: { 
          name, 
          age: Number(age), 
          class: className || null,
          standardId: standardId ? Number(standardId) : null,
          sectionId: sectionId ? Number(sectionId) : null
        }
      });

      // If user account requested, create it
      if (createUserAccount) {
        // Get school name from settings
        const settings = await prisma.settings.findFirst();
        const schoolName = settings?.appTitle || "SKLZ";
        
        const username = customUsername || generateUsername(newStudent.id, name);
        const password = customPassword || generateDefaultPassword(name);
        const email = generateEmail(username, schoolName);
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user account
        const newUser = await prisma.user.create({
          data: {
            username,
            password: hashedPassword,
            fullName: name,
            email,
            role: "viewer",
            userType: "student",
            isActive: true
          }
        });

        // Link user to student
        await prisma.student.update({
          where: { id: newStudent.id },
          data: { userId: newUser.id }
        });

        // Return student with user info
        return res.json({
          ...newStudent,
          userId: newUser.id,
          user: {
            id: newUser.id,
            username: newUser.username,
            isActive: newUser.isActive
          },
          generatedCredentials: {
            username: username,
            password: password // Return plain password for display (one-time only)
          }
        });
      }

      res.json(newStudent);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Update student
  router.put("/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const { name, age, className, standardId, sectionId } = req.body;
      const updated = await prisma.student.update({
        where: { id },
        data: { 
          name, 
          age: Number(age), 
          class: className || null,
          standardId: standardId ? Number(standardId) : null,
          sectionId: sectionId ? Number(sectionId) : null
        },
        include: {
          standard: {
            select: {
              id: true,
              name: true
            }
          },
          section: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Delete student
  router.delete("/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      
      // First, get the student to check if they have a linked user account
      const student = await prisma.student.findUnique({
        where: { id },
        include: { user: true }
      });

      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }

      // If student has a linked user account, delete it first
      if (student.userId) {
        await prisma.user.delete({ where: { id: student.userId } });
      }

      // Then delete the student
      await prisma.student.delete({ where: { id } });
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};

