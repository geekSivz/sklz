const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();

module.exports = (prisma) => {
  // Get all users
  router.get("/", async (req, res) => {
    try {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          username: true,
          fullName: true,
          email: true,
          role: true,
          userType: true,
          isActive: true,
          canDelete: true,
          canApprove: true,
          createdAt: true,
          updatedAt: true,
          // password excluded for security
        }
      });
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get single user (for editing - includes more details)
  router.get("/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const user = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          username: true,
          fullName: true,
          email: true,
          role: true,
          userType: true,
          isActive: true,
          canDelete: true,
          canApprove: true,
          createdAt: true,
          updatedAt: true,
          // password still excluded - will be reset via form
        }
      });

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json(user);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create user
  router.post("/", async (req, res) => {
    try {
      const { username, password, fullName, email, role, canDelete, canApprove } = req.body;

      // Check if username already exists
      const existingUser = await prisma.user.findUnique({
        where: { username }
      });

      if (existingUser) {
        return res.status(400).json({ error: "Username already exists" });
      }

      // Check if email already exists
      const existingEmail = await prisma.user.findUnique({
        where: { email }
      });

      if (existingEmail) {
        return res.status(400).json({ error: "Email already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const newUser = await prisma.user.create({
        data: {
          username,
          password: hashedPassword,
          fullName,
          email,
          role: role || "viewer",
          userType: "admin", // Manual user creation = admin type
          canDelete: canDelete || false,
          canApprove: canApprove || false
        },
        select: {
          id: true,
          username: true,
          fullName: true,
          email: true,
          role: true,
          userType: true,
          isActive: true,
          canDelete: true,
          canApprove: true,
          createdAt: true,
          // password excluded
        }
      });

      res.json(newUser);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Update user
  router.put("/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const { fullName, email, role, isActive, canDelete, canApprove, password } = req.body;

      const updateData = {
        fullName,
        email,
        role,
        isActive,
        canDelete: canDelete ?? false,
        canApprove: canApprove ?? false
      };

      // Only update password if provided
      if (password) {
        updateData.password = await bcrypt.hash(password, 10);
      }

      const updatedUser = await prisma.user.update({
        where: { id },
        data: updateData,
        select: {
          id: true,
          username: true,
          fullName: true,
          email: true,
          role: true,
          userType: true,
          isActive: true,
          canDelete: true,
          canApprove: true,
          createdAt: true,
          updatedAt: true,
          // password excluded
        }
      });

      res.json(updatedUser);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Delete user
  router.delete("/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      await prisma.user.delete({ where: { id } });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};
