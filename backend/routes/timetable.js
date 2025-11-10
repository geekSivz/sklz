const express = require("express");

module.exports = (prisma) => {
  const router = express.Router();

  // Get timetable entries
  router.get("/", async (req, res) => {
    try {
      const { standardId, sectionId, dayOfWeek } = req.query;
      
      let whereCondition = {};
      
      if (standardId) {
        whereCondition.standardId = parseInt(standardId);
      }
      
      if (sectionId) {
        whereCondition.sectionId = parseInt(sectionId);
      }
      
      if (dayOfWeek) {
        whereCondition.dayOfWeek = dayOfWeek;
      }

      const timetable = await prisma.timetable.findMany({
        where: whereCondition,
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
          },
          staff: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: [
          { dayOfWeek: 'asc' },
          { startTime: 'asc' }
        ]
      });

      res.json(timetable);
    } catch (error) {
      console.error("Error fetching timetable:", error);
      res.status(500).json({ error: "Failed to fetch timetable" });
    }
  });

  // Create timetable entry
  router.post("/", async (req, res) => {
    try {
      const { standardId, sectionId, dayOfWeek, subject, startTime, endTime, staffId } = req.body;
      
      if (!standardId || !dayOfWeek || !subject || !startTime || !endTime) {
        return res.status(400).json({ 
          error: "standardId, dayOfWeek, subject, startTime, and endTime are required" 
        });
      }

      const timetable = await prisma.timetable.create({
        data: {
          standardId: parseInt(standardId),
          sectionId: sectionId ? parseInt(sectionId) : null,
          dayOfWeek,
          subject,
          startTime,
          endTime,
          staffId: staffId ? parseInt(staffId) : null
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
          },
          staff: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      res.json(timetable);
    } catch (error) {
      console.error("Error creating timetable entry:", error);
      res.status(500).json({ error: "Failed to create timetable entry" });
    }
  });

  // Update timetable entry
  router.put("/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { dayOfWeek, subject, startTime, endTime, staffId } = req.body;
      
      const updateData = {};
      if (dayOfWeek) updateData.dayOfWeek = dayOfWeek;
      if (subject) updateData.subject = subject;
      if (startTime) updateData.startTime = startTime;
      if (endTime) updateData.endTime = endTime;
      if (staffId !== undefined) updateData.staffId = staffId ? parseInt(staffId) : null;

      const timetable = await prisma.timetable.update({
        where: { id },
        data: updateData,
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
          },
          staff: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      res.json(timetable);
    } catch (error) {
      console.error("Error updating timetable entry:", error);
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Timetable entry not found" });
      }
      res.status(500).json({ error: "Failed to update timetable entry" });
    }
  });

  // Delete timetable entry
  router.delete("/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      await prisma.timetable.delete({
        where: { id }
      });

      res.json({ success: true, message: "Timetable entry deleted successfully" });
    } catch (error) {
      console.error("Error deleting timetable entry:", error);
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Timetable entry not found" });
      }
      res.status(500).json({ error: "Failed to delete timetable entry" });
    }
  });

  // Get timetable for student
  router.get("/student/:studentId", async (req, res) => {
    try {
      const studentId = parseInt(req.params.studentId);
      const { date } = req.query;
      
      // Get student's class and section
      const student = await prisma.student.findUnique({
        where: { id: studentId },
        include: {
          standard: true,
          section: true
        }
      });

      if (!student || !student.standardId) {
        return res.status(404).json({ error: "Student or student's class not found" });
      }

      // Determine day of week
      let dayOfWeek;
      if (date) {
        const dateObj = new Date(date);
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        dayOfWeek = days[dateObj.getDay()];
      } else {
        const today = new Date();
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        dayOfWeek = days[today.getDay()];
      }

      // Get timetable for that day
      const whereCondition = {
        standardId: student.standardId,
        dayOfWeek: dayOfWeek
      };

      if (student.sectionId) {
        whereCondition.OR = [
          { sectionId: student.sectionId },
          { sectionId: null } // Classes for all sections
        ];
      }

      const timetable = await prisma.timetable.findMany({
        where: whereCondition,
        include: {
          staff: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: {
          startTime: 'asc'
        }
      });

      res.json({
        student: {
          id: student.id,
          name: student.name,
          standard: student.standard,
          section: student.section
        },
        date: date || new Date().toISOString().split('T')[0],
        dayOfWeek,
        classes: timetable
      });
    } catch (error) {
      console.error("Error fetching student timetable:", error);
      res.status(500).json({ error: "Failed to fetch student timetable" });
    }
  });

  return router;
};

