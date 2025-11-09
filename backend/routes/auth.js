const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();

module.exports = (prisma) => {
  // Login
  router.post("/login", async (req, res) => {
    try {
      const { username, password } = req.body;

      // Find user by username
      const user = await prisma.user.findUnique({
        where: { username }
      });

      if (!user) {
        return res.status(401).json({ error: "Invalid username or password" });
      }

      // Check if user is active
      if (!user.isActive) {
        return res.status(403).json({ error: "Account is disabled" });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid username or password" });
      }

      // Return user data (excluding password)
      const { password: _, ...userWithoutPassword } = user;
      res.json({
        success: true,
        user: userWithoutPassword
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Logout
  router.post("/logout", async (req, res) => {
    try {
      res.json({ success: true, message: "Logged out successfully" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get current user (for session verification)
  router.get("/me", async (req, res) => {
    try {
      // This would normally check session/token
      // For now, return a basic response
      res.json({ authenticated: false });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};

