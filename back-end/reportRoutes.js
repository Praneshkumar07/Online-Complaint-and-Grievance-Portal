import express from "express";
import pool from "./Service.js";
import papaparse from "papaparse";
import PDFDocument from "pdfkit";

const router = express.Router();

// GET /api/reports/trends
router.get("/trends", async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    const [byStatus] = await connection.execute(
      `SELECT current_status as status, COUNT(*) as count FROM complaints GROUP BY current_status`
    );
    const [byCategory] = await connection.execute(
      `SELECT submission_type as category, COUNT(*) as count FROM complaints GROUP BY submission_type`
    );
    const [byTime] = await connection.execute(
      `SELECT DATE(created_at) as date, COUNT(*) as count 
       FROM complaints 
       WHERE created_at >= (NOW() - INTERVAL 30 DAY)
       GROUP BY DATE(created_at)
       ORDER BY date ASC`
    );
    connection.release();
    res.json({
      trends: { byStatus, byCategory, byTime },
    });
  } catch (error) {
    console.error("Error generating report trends:", error);
    if (connection) connection.release();
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/reports/export/csv
router.get("/export/csv", async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    // (IMPROVEMENT: Added 'description' from your schema)
    const [complaints] = await connection.execute(
      `SELECT id, submission_type, subject, description, current_status, created_at FROM complaints`
    );
    connection.release();
    const csv = papaparse.unparse(complaints);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=complaints_report.csv");
    res.status(200).send(csv);
  } catch (error) {
    console.error("Error exporting CSV:", error);
    if (connection) connection.release();
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/reports/export/pdf
router.get("/export/pdf", async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    const [complaints] = await connection.execute(
      `SELECT id, submission_type, subject, current_status, created_at FROM complaints ORDER BY created_at DESC`
    );
    connection.release();
    
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=complaints_report.pdf");
    doc.pipe(res);

    doc.fontSize(18).text("Complaints Report", { align: "center" });
    doc.moveDown(2);

    // Table Header
    doc.fontSize(12).font("Helvetica-Bold");
    const yHeader = doc.y;
    doc.text("ID", 50, yHeader, { width: 40 });
    doc.text("Type", 100, yHeader, { width: 80 });
    doc.text("Subject", 190, yHeader, { width: 150 });
    doc.text("Status", 350, yHeader, { width: 80 });
    doc.text("Date", 440, yHeader, { width: 100, align: "right" });
    doc.moveDown(0.5);
    doc.font("Helvetica");
    doc.strokeColor("#aaaaaa").lineWidth(1).moveTo(50, doc.y).lineTo(540, doc.y).stroke();
    doc.moveDown();

    // Table Rows
    for (const complaint of complaints) {
      const y = doc.y;
      doc.text(complaint.id, 50, y, { width: 40 });
      doc.text(complaint.submission_type, 100, y, { width: 80 });
      doc.text(complaint.subject.substring(0, 30), 190, y, { width: 150 });
      doc.text(complaint.current_status, 350, y, { width: 80 });
      doc.text(new Date(complaint.created_at).toLocaleDateString(), 440, y, { width: 100, align: "right" });
      doc.moveDown(0.5);
    }
    doc.end();
  } catch (error) {
    console.error("Error exporting PDF:", error);
    if (connection) connection.release();
    if (!res.headersSent) {
      res.status(500).json({ message: "Server error" });
    }
  }
});

export default router;