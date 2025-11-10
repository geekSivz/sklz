const express = require("express");

module.exports = (prisma) => {
  const router = express.Router();

  // Get attendance records
  router.get("/", async (req, res) => {
    try {
      const { studentId, date, startDate, endDate, status } = req.query;
      
      let whereCondition = {};
      
      if (studentId) {
        whereCondition.studentId = parseInt(studentId);
      }
      
      if (date) {
        // Single date
        const targetDate = new Date(date);
        targetDate.setHours(0, 0, 0, 0);
        whereCondition.date = targetDate;
      } else if (startDate && endDate) {
        // Date range
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        
        whereCondition.date = {
          gte: start,
          lte: end
        };
      }
      
      if (status) {
        whereCondition.status = status;
      }

      const attendance = await prisma.attendance.findMany({
        where: whereCondition,
        include: {
          student: {
            select: {
              id: true,
              name: true,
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
          },
          markedBy: {
            select: {
              id: true,
              fullName: true,
              role: true
            }
          }
        },
        orderBy: {
          date: "desc"
        }
      });

      res.json(attendance);
    } catch (error) {
      console.error("Error fetching attendance:", error);
      res.status(500).json({ error: "Failed to fetch attendance" });
    }
  });

  // Mark attendance for single student
  router.post("/", async (req, res) => {
    try {
      const { studentId, date, status, markedById, notes, userRole, userType } = req.body;
      
      if (!studentId || !date || !status) {
        return res.status(400).json({ error: "studentId, date, and status are required" });
      }

      // Authorization check: Only assigned teachers can mark attendance
      if (userType === 'staff' && userRole === 'viewer' && markedById) {
        // Get the student's class
        const student = await prisma.student.findUnique({
          where: { id: parseInt(studentId) },
          include: { standard: true }
        });

        if (!student || !student.standardId) {
          return res.status(404).json({ error: "Student or student's class not found" });
        }

        // Get the staff member who is marking attendance
        const staff = await prisma.staffs.findFirst({
          where: { userId: parseInt(markedById) },
          include: { assignedClasses: true }
        });

        if (!staff) {
          return res.status(404).json({ error: "Staff member not found" });
        }

        // Check if this teacher is assigned to the student's class
        const isAssigned = staff.assignedClasses.some(
          assignment => assignment.standardId === student.standardId
        );

        if (!isAssigned) {
          return res.status(403).json({ 
            error: "You are not authorized to mark attendance for this student. Only teachers assigned to this student's class can mark attendance." 
          });
        }
      }

      const attendanceDate = new Date(date);
      attendanceDate.setHours(0, 0, 0, 0);

      // Upsert (create or update if exists)
      const attendance = await prisma.attendance.upsert({
        where: {
          studentId_date: {
            studentId: parseInt(studentId),
            date: attendanceDate
          }
        },
        update: {
          status,
          markedById: markedById ? parseInt(markedById) : null,
          notes: notes || null
        },
        create: {
          studentId: parseInt(studentId),
          date: attendanceDate,
          status,
          markedById: markedById ? parseInt(markedById) : null,
          notes: notes || null
        },
        include: {
          student: {
            select: {
              id: true,
              name: true
            }
          },
          markedBy: {
            select: {
              id: true,
              fullName: true,
              role: true
            }
          }
        }
      });

      console.log("✅ Attendance saved successfully:", {
        id: attendance.id,
        studentId: attendance.studentId,
        date: attendance.date,
        status: attendance.status,
        markedById: attendance.markedById
      });

      res.json(attendance);
    } catch (error) {
      console.error("Error marking attendance:", error);
      res.status(500).json({ error: "Failed to mark attendance" });
    }
  });

  // Bulk mark attendance for multiple students
  router.post("/bulk", async (req, res) => {
    try {
      const { studentIds, date, status, markedById, notes, userRole, userType } = req.body;
      
      if (!studentIds || !Array.isArray(studentIds) || !date || !status) {
        return res.status(400).json({ error: "studentIds (array), date, and status are required" });
      }

      // Authorization check for staff with viewer role
      if (userType === 'staff' && userRole === 'viewer' && markedById) {
        // Get the staff member who is marking attendance
        const staff = await prisma.staffs.findFirst({
          where: { userId: parseInt(markedById) },
          include: { assignedClasses: true }
        });

        if (!staff) {
          return res.status(404).json({ error: "Staff member not found" });
        }

        // Get assigned class IDs
        const assignedClassIds = staff.assignedClasses.map(ac => ac.standardId);

        // Check all students are in assigned classes
        const students = await prisma.student.findMany({
          where: { id: { in: studentIds.map(id => parseInt(id)) } },
          select: { id: true, standardId: true, name: true }
        });

        const unauthorizedStudents = students.filter(
          student => !student.standardId || !assignedClassIds.includes(student.standardId)
        );

        if (unauthorizedStudents.length > 0) {
          return res.status(403).json({ 
            error: `You are not authorized to mark attendance for some students. Only teachers assigned to students' classes can mark attendance.`,
            unauthorizedStudents: unauthorizedStudents.map(s => s.name)
          });
        }
      }

      const attendanceDate = new Date(date);
      attendanceDate.setHours(0, 0, 0, 0);

      const results = [];
      
      for (const studentId of studentIds) {
        const attendance = await prisma.attendance.upsert({
          where: {
            studentId_date: {
              studentId: parseInt(studentId),
              date: attendanceDate
            }
          },
          update: {
            status,
            markedById: markedById ? parseInt(markedById) : null,
            notes: notes || null
          },
          create: {
            studentId: parseInt(studentId),
            date: attendanceDate,
            status,
            markedById: markedById ? parseInt(markedById) : null,
            notes: notes || null
          }
        });
        results.push(attendance);
      }

      res.json({ 
        success: true, 
        count: results.length,
        records: results
      });
    } catch (error) {
      console.error("Error bulk marking attendance:", error);
      res.status(500).json({ error: "Failed to mark bulk attendance" });
    }
  });

  // Update attendance record
  router.put("/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, notes, markedById, userRole, userType } = req.body;
      
      // Authorization check: Only assigned teachers can update attendance
      if (userType === 'staff' && userRole === 'viewer' && markedById) {
        // Get the existing attendance record
        const existingAttendance = await prisma.attendance.findUnique({
          where: { id },
          include: { 
            student: { 
              include: { standard: true } 
            } 
          }
        });

        if (!existingAttendance) {
          return res.status(404).json({ error: "Attendance record not found" });
        }

        // Get the staff member
        const staff = await prisma.staffs.findFirst({
          where: { userId: parseInt(markedById) },
          include: { assignedClasses: true }
        });

        if (!staff) {
          return res.status(404).json({ error: "Staff member not found" });
        }

        // Check if teacher is assigned to this student's class
        const isAssigned = staff.assignedClasses.some(
          assignment => assignment.standardId === existingAttendance.student.standardId
        );

        if (!isAssigned) {
          return res.status(403).json({ 
            error: "You are not authorized to update attendance for this student." 
          });
        }
      }
      
      const updateData = {};
      if (status) updateData.status = status;
      if (notes !== undefined) updateData.notes = notes || null;
      if (markedById) updateData.markedById = parseInt(markedById);

      const attendance = await prisma.attendance.update({
        where: { id },
        data: updateData,
        include: {
          student: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      res.json(attendance);
    } catch (error) {
      console.error("Error updating attendance:", error);
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Attendance record not found" });
      }
      res.status(500).json({ error: "Failed to update attendance" });
    }
  });

  // Delete attendance record
  router.delete("/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      await prisma.attendance.delete({
        where: { id }
      });

      res.json({ success: true, message: "Attendance deleted successfully" });
    } catch (error) {
      console.error("Error deleting attendance:", error);
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Attendance record not found" });
      }
      res.status(500).json({ error: "Failed to delete attendance" });
    }
  });

  // Get attendance summary/stats
  router.get("/summary", async (req, res) => {
    try {
      const { studentId, startDate, endDate } = req.query;
      
      if (!studentId || !startDate || !endDate) {
        return res.status(400).json({ error: "studentId, startDate, and endDate are required" });
      }

      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      const attendance = await prisma.attendance.findMany({
        where: {
          studentId: parseInt(studentId),
          date: {
            gte: start,
            lte: end
          }
        }
      });

      // Calculate statistics
      const total = attendance.length;
      const present = attendance.filter(a => a.status === "present").length;
      const absent = attendance.filter(a => a.status === "absent").length;
      const late = attendance.filter(a => a.status === "late").length;
      const halfDay = attendance.filter(a => a.status === "half_day").length;
      const leave = attendance.filter(a => a.status === "leave").length;

      const attendancePercentage = total > 0 ? ((present + late + halfDay) / total * 100).toFixed(2) : 0;

      res.json({
        total,
        present,
        absent,
        late,
        halfDay,
        leave,
        attendancePercentage,
        records: attendance
      });
    } catch (error) {
      console.error("Error getting attendance summary:", error);
      res.status(500).json({ error: "Failed to get attendance summary" });
    }
  });

  return router;
};

