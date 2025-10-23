// complaint.js
const express = require("express");
const router = express.Router();
const db = require("../db"); // your MySQL pool connection

// Get complaints for a specific user
router.get("/user/:userId", (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({ message: "User ID is required" });
  }

  const complaintQuery = "SELECT * FROM complaints WHERE user_id = ?";
  db.query(complaintQuery, [userId], (err, complaints) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Server error" });
    }

    if (complaints.length === 0) return res.json([]);

    // Fetch timelines for each complaint
    const complaintIds = complaints.map(c => c.id);
    const timelineQuery = "SELECT * FROM timelines WHERE complaint_id IN (?)";

    db.query(timelineQuery, [complaintIds], (err2, timelines) => {
      if (err2) {
        console.error(err2);
        return res.status(500).json({ message: "Server error" });
      }

      // Attach timelines to complaints
      const complaintsWithTimeline = complaints.map(c => ({
        ...c,
        timeline: timelines.filter(t => t.complaint_id === c.id),
      }));

      res.json(complaintsWithTimeline);
    });
  });
});

module.exports = router;