const express = require("express");
const bcrypt = require("bcryptjs");
const { generateUsername, generateDefaultPassword, generateEmail } = require("../utils/userGenerator");
const router = express.Router();

module.exports = (prisma) => {
  // Get all staffs
  router.get("/", async (req, res) => {
    try {
      const staffs = await prisma.staffs.findMany({
        include: {
          user: {
            select: {
              id: true,
              username: true,
              isActive: true
            }
          },
          designationRef: {
            select: {
              id: true,
              name: true
            }
          },
          departmentRef: {
            select: {
              id: true,
              name: true
            }
          },
          assignedClasses: {
            include: {
              standard: {
                select: {
                  id: true,
                  name: true
                }
              }
            }
          }
        }
      });
      res.json(staffs);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Add staff
  router.post("/", async (req, res) => {
    try {
      const { name, designation, department, designationId, departmentId, createUserAccount, username: customUsername, password: customPassword } = req.body;
      
      // Create staff first
      const newStaff = await prisma.staffs.create({
        data: { 
          name, 
          designation: designation || null,
          department: department || null,
          designationId: designationId ? Number(designationId) : null,
          departmentId: departmentId ? Number(departmentId) : null
        }
      });

      // If user account requested, create it
      if (createUserAccount) {
        // Get school name from settings
        const settings = await prisma.settings.findFirst();
        const schoolName = settings?.appTitle || "SKLZ";
        
        const username = customUsername || generateUsername(newStaff.id, name);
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
            userType: "staff",
            isActive: true
          }
        });

        // Link user to staff
        await prisma.staffs.update({
          where: { id: newStaff.id },
          data: { userId: newUser.id }
        });

        // Return staff with user info
        return res.json({
          ...newStaff,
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

      res.json(newStaff);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Update staff
  router.put("/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const { name, designation, department, designationId, departmentId } = req.body;
      const updated = await prisma.staffs.update({
        where: { id },
        data: { 
          name, 
          designation: designation || null,
          department: department || null,
          designationId: designationId ? Number(designationId) : null,
          departmentId: departmentId ? Number(departmentId) : null
        },
        include: {
          designationRef: {
            select: {
              id: true,
              name: true
            }
          },
          departmentRef: {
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

  // Delete staff
  router.delete("/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      
      // First, get the staff to check if they have a linked user account
      const staff = await prisma.staffs.findUnique({
        where: { id },
        include: { user: true }
      });

      if (!staff) {
        return res.status(404).json({ error: "Staff not found" });
      }

      // If staff has a linked user account, delete it first
      if (staff.userId) {
        await prisma.user.delete({ where: { id: staff.userId } });
      }

      // Then delete the staff
      await prisma.staffs.delete({ where: { id } });
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Assign classes to staff
  router.post("/:id/assign-classes", async (req, res) => {
    try {
      const staffId = Number(req.params.id);
      const { standardIds } = req.body; // Array of standard IDs
      
      // Delete existing assignments
      await prisma.staffClassAssignment.deleteMany({
        where: { staffId }
      });
      
      // Create new assignments
      if (standardIds && standardIds.length > 0) {
        await prisma.staffClassAssignment.createMany({
          data: standardIds.map(standardId => ({
            staffId,
            standardId: Number(standardId)
          }))
        });
      }
      
      // Return updated staff with assignments
      const updatedStaff = await prisma.staffs.findUnique({
        where: { id: staffId },
        include: {
          assignedClasses: {
            include: {
              standard: {
                select: {
                  id: true,
                  name: true
                }
              }
            }
          }
        }
      });
      
      res.json(updatedStaff);
    } catch (error) {
      console.error("Error assigning classes:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Get staff's assigned classes
  router.get("/:id/assigned-classes", async (req, res) => {
    try {
      const staffId = Number(req.params.id);
      
      const assignments = await prisma.staffClassAssignment.findMany({
        where: { staffId },
        include: {
          standard: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });
      
      res.json(assignments);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};

