const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();

module.exports = (prisma) => {
  // Get all approval requests
  router.get("/", async (req, res) => {
    try {
      const { status, userId } = req.query;
      
      const whereConditions = {};
      if (status) {
        whereConditions.status = status;
      }
      if (userId) {
        whereConditions.requestedById = parseInt(userId);
      }

      const requests = await prisma.approvalRequest.findMany({
        where: whereConditions,
        include: {
          requestedBy: {
            select: {
              id: true,
              username: true,
              fullName: true,
              role: true
            }
          },
          approvedBy: {
            select: {
              id: true,
              username: true,
              fullName: true,
              role: true
            }
          }
        },
        orderBy: {
          createdAt: "desc"
        }
      });

      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get pending requests count
  router.get("/count", async (req, res) => {
    try {
      const count = await prisma.approvalRequest.count({
        where: { status: "pending" }
      });
      res.json({ count });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create approval request
  router.post("/", async (req, res) => {
    try {
      const { requestType, targetTable, targetId, requestData, requestedById, requestNotes } = req.body;

      const newRequest = await prisma.approvalRequest.create({
        data: {
          requestType,
          targetTable,
          targetId: targetId ? parseInt(targetId) : null,
          requestData: JSON.stringify(requestData),
          requestedById: parseInt(requestedById),
          requestNotes,
          status: "pending"
        },
        include: {
          requestedBy: {
            select: {
              id: true,
              username: true,
              fullName: true,
              role: true
            }
          }
        }
      });

      res.json(newRequest);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Approve or reject request
  router.put("/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, approvedById, approvalNotes } = req.body;

      if (!["approved", "rejected"].includes(status)) {
        return res.status(400).json({ error: "Invalid status. Must be 'approved' or 'rejected'" });
      }

      // Get the request
      const request = await prisma.approvalRequest.findUnique({
        where: { id }
      });

      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }

      if (request.status !== "pending") {
        return res.status(400).json({ error: "Request has already been processed" });
      }

      // Update request status
      const updatedRequest = await prisma.approvalRequest.update({
        where: { id },
        data: {
          status,
          approvedById: approvedById ? parseInt(approvedById) : null,
          approvalNotes,
          processedAt: new Date()
        },
        include: {
          requestedBy: {
            select: {
              id: true,
              username: true,
              fullName: true,
              role: true
            }
          },
          approvedBy: {
            select: {
              id: true,
              username: true,
              fullName: true,
              role: true
            }
          }
        }
      });

      // If approved, apply the changes
      if (status === "approved") {
        await applyApprovedChanges(prisma, request);
      }

      res.json(updatedRequest);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Delete request (cancel)
  router.delete("/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      await prisma.approvalRequest.delete({
        where: { id }
      });

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};

// Apply approved changes to the database
async function applyApprovedChanges(prisma, request) {
  const data = JSON.parse(request.requestData);

  try {
    switch (request.requestType) {
      case "student_password":
        // Hash the password before saving
        const studentHashedPassword = await bcrypt.hash(data.password, 10);
        
        // Get the student to find the linked user
        const student = await prisma.student.findUnique({
          where: { id: request.targetId },
          select: { userId: true, name: true }
        });
        
        if (!student) {
          throw new Error(`Student with ID ${request.targetId} not found`);
        }
        
        // Update ONLY the linked user password (students don't have password field)
        if (student?.userId) {
          await prisma.user.update({
            where: { id: student.userId },
            data: { password: studentHashedPassword }
          });
          console.log(`✅ Password updated for student: ${student.name} (userId: ${student.userId})`);
        } else {
          throw new Error(`Student "${student.name}" does not have a linked user account`);
        }
        break;

      case "staff_password":
        // Hash the password before saving
        const staffHashedPassword = await bcrypt.hash(data.password, 10);
        
        // Get the staff to find the linked user
        const staff = await prisma.staffs.findUnique({
          where: { id: request.targetId },
          select: { userId: true, name: true }
        });
        
        if (!staff) {
          throw new Error(`Staff with ID ${request.targetId} not found`);
        }
        
        // Update ONLY the linked user password (staff don't have password field)
        if (staff?.userId) {
          await prisma.user.update({
            where: { id: staff.userId },
            data: { password: staffHashedPassword }
          });
          console.log(`✅ Password updated for staff: ${staff.name} (userId: ${staff.userId})`);
        } else {
          throw new Error(`Staff "${staff.name}" does not have a linked user account`);
        }
        break;

      case "student_create":
        // Create new student
        await prisma.student.create({ data });
        break;

      case "student_update":
        // Update existing student
        await prisma.student.update({
          where: { id: request.targetId },
          data
        });
        break;

      case "staff_create":
        // Create new staff
        await prisma.staffs.create({ data });
        break;

      case "staff_update":
        // Update existing staff
        await prisma.staffs.update({
          where: { id: request.targetId },
          data
        });
        break;

      default:
        console.error("Unknown request type:", request.requestType);
    }
  } catch (error) {
    console.error("Error applying approved changes:", error);
    throw error;
  }
}

