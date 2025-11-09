const express = require("express");
const router = express.Router();

module.exports = (upload) => {
  // Upload logo file
  router.post("/logo", upload.single("logo"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }
      const logoUrl = `http://localhost:4000/uploads/${req.file.filename}`;
      res.json({ logoUrl });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};

