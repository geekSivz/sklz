const express = require("express");
const router = express.Router();

module.exports = (prisma) => {
  // Get settings
  router.get("/", async (req, res) => {
    try {
      let settings = await prisma.settings.findFirst();
      if (!settings) {
        settings = await prisma.settings.create({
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
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Update settings
  router.put("/", async (req, res) => {
    try {
      const { appTitle, slogan, themeColor, logoUrl, showButtonLabels, enableSearch, searchApiThreshold } = req.body;
      let settings = await prisma.settings.findFirst();
      
      if (!settings) {
        settings = await prisma.settings.create({
          data: { 
            appTitle, 
            slogan, 
            themeColor, 
            logoUrl, 
            showButtonLabels,
            enableSearch: enableSearch ?? true,
            searchApiThreshold: searchApiThreshold ?? 50
          }
        });
      } else {
        settings = await prisma.settings.update({
          where: { id: settings.id },
          data: { 
            appTitle, 
            slogan, 
            themeColor, 
            logoUrl, 
            showButtonLabels,
            enableSearch: enableSearch ?? true,
            searchApiThreshold: searchApiThreshold ?? 50,
            updatedAt: new Date() 
          }
        });
      }
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};

