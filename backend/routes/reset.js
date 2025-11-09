const express = require("express");
const router = express.Router();

module.exports = (prisma) => {
  // Reset database - Clear all tables except super admin
  router.post("/", async (req, res) => {
    try {
      const { confirmReset } = req.body;

      if (!confirmReset) {
        return res.status(400).json({ error: "Confirmation required" });
      }

      // Get the super admin user before deleting
      const superAdmin = await prisma.user.findFirst({
        where: { role: "superadmin" }
      });

      if (!superAdmin) {
        return res.status(404).json({ error: "Super admin not found. Cannot reset database." });
      }

      // Delete all records in order (respecting foreign key constraints)
      
      // 1. Delete approval requests
      const deletedApprovals = await prisma.approvalRequest.deleteMany({});
      
      // 2. Delete all users except super admin
      const deletedUsers = await prisma.user.deleteMany({
        where: {
          role: { not: "superadmin" }
        }
      });

      // 3. Delete all students
      const deletedStudents = await prisma.student.deleteMany({});

      // 4. Delete all staff
      const deletedStaffs = await prisma.staffs.deleteMany({});

      // 5. Reset auto-increment counters for all tables
      // This ensures new records start from ID 1
      await prisma.$executeRawUnsafe(`DELETE FROM sqlite_sequence WHERE name='ApprovalRequest'`);
      await prisma.$executeRawUnsafe(`DELETE FROM sqlite_sequence WHERE name='Student'`);
      await prisma.$executeRawUnsafe(`DELETE FROM sqlite_sequence WHERE name='Staffs'`);
      
      // Note: We don't reset User table sequence because super admin is preserved
      // If we did, the next user would conflict with super admin's ID

      // 6. Reset settings to default (but keep the record)
      const settings = await prisma.settings.findFirst();
      let updatedSettings = null;
      
      if (settings) {
        updatedSettings = await prisma.settings.update({
          where: { id: settings.id },
          data: {
            appTitle: "Student Management System",
            slogan: "Excellence in Education",
            themeColor: "#ffffff",
            logoUrl: null,
            showButtonLabels: true,
            enableSearch: true,
            searchApiThreshold: 50
          }
        });
      }

      // Return summary
      res.json({
        success: true,
        message: "Database reset successfully",
        summary: {
          deletedApprovals: deletedApprovals.count,
          deletedUsers: deletedUsers.count,
          deletedStudents: deletedStudents.count,
          deletedStaffs: deletedStaffs.count,
          settingsReset: !!updatedSettings,
          superAdminPreserved: true,
          superAdminUsername: superAdmin.username
        }
      });
    } catch (error) {
      console.error("Error resetting database:", error);
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};

