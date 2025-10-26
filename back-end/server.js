import express from "express";
import cors from "cors";
import pool from "./Service.js";
import { startEscalationService } from "./escalationService.js";
import reportRoutes from "./reportRoutes.js";

const app = express();
app.use(cors());
app.use(express.json()); // To read JSON body
app.use("/api/reports", reportRoutes);


// ✅ Signup API
app.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const connection = await pool.getConnection();
    await connection.query(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, password]
    );
    connection.release();
    res.json({ message: "User registered successfully!" });
  } catch (err) {
    console.error(err);
    if (err.code === "ER_DUP_ENTRY") {
      res.status(400).json({ message: "Email already exists!" });
    } else {
      res.status(500).json({ message: "Signup failed! " + err.message });
    }
  }
});


// ✅ Login API
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      "SELECT id, name, email, password FROM users WHERE email = ?",
      [email]
    );
    connection.release();

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    const user = rows[0];

    if (user.password !== password) {
      return res.status(401).json({ success: false, message: "Invalid password" });
    }

    // ✅ Identify admin
    const isAdmin = email === "admin@portal.com";

    res.json({
      success: true,
      message: "Login successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: isAdmin ? "admin" : "user",
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Login failed!" });
  }
});

// ✅ Submit Complaint API
app.post("/submit-complaint", async (req, res) => {
  const { submissionType, subject, description, attachment } = req.body;
  try {
    const connection = await pool.getConnection();

    const [result]=await connection.query(
      "INSERT INTO complaints (submission_type, subject, description, attachment, current_status) VALUES (?, ?, ?, ?, 'New')",
      [submissionType, subject, description, attachment || null]
    );
    const complaintId = result.insertId;
    connection.release();
    res.json({ message: "Complaint submitted successfully!", complaintId : complaintId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to submit complaint: " + err.message });
  }
});

// ✅ Get Complaint Status and History
app.get("/complaint/:id/status", async (req, res) => {
  const complaintId = req.params.id;

  try {
    const connection = await pool.getConnection();
    const [complaints] = await connection.query(
      "SELECT id, submission_type, subject, description, attachment, created_at, current_status FROM complaints WHERE id = ?",
      [complaintId]
    );

    if (complaints.length === 0) {
      connection.release();
      return res.status(404).json({ message: "Complaint not found" });
    }

    const [updates] = await connection.query(
      "SELECT status, update_time, admin_comment FROM statusupdates WHERE complaint_id = ? ORDER BY update_time ASC",
      [complaintId]
    );

    connection.release();

    res.json({
      complaint: complaints[0],
      updates: updates
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching complaint status" });
  }
});


// complaint history for user (for simplicity, no auth implemented here)
app.get("/complaints", async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query("SELECT * FROM complaints ORDER BY created_at DESC");
    connection.release();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch complaints: " + err.message });
  }
});



/* =====================================================
   📊 ADMIN DASHBOARD ROUTES
===================================================== */

// 🟢 Overview Counts
app.get("/api/overview", async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query(`
      SELECT 
        COUNT(*) AS total,
        SUM(current_status = 'New') AS pending,
        SUM(current_status = 'Under Review') AS progress,
        SUM(current_status = 'Resolved') AS resolved
      FROM complaints
    `);
    connection.release();
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch overview" });
  }
});

// 🟡 All Complaints for Admin
app.get("/api/complaints", async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query(`
      SELECT c.id, c.subject AS title, c.current_status AS status,
             (SELECT su.admin_comment 
              FROM statusupdates su 
              WHERE su.complaint_id = c.id 
              ORDER BY su.update_time DESC LIMIT 1) AS admin_reply
      FROM complaints c
      ORDER BY c.created_at DESC
    `);
    connection.release();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch complaints" });
  }
});

// ✍️ Update Complaint Status (Admin)
app.put("/api/complaints/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const connection = await pool.getConnection();
    await connection.query(
      "UPDATE complaints SET current_status = ? WHERE id = ?",
      [status, id]
    );
    await connection.query(
      "INSERT INTO statusupdates (complaint_id, status) VALUES (?, ?)",
      [id, status]
    );
    connection.release();
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update status" });
  }
});

// 💬 Add Admin Reply
app.post("/api/complaints/:id/reply", async (req, res) => {
  const { id } = req.params;
  const { reply } = req.body;

  try {
    const connection = await pool.getConnection();
    const [[complaint]] = await connection.query(
      "SELECT current_status FROM complaints WHERE id = ?",
      [id]
    );

    if (!complaint) {
      connection.release();
      return res.status(404).json({ error: "Complaint not found" });
    }

    await connection.query(
      "INSERT INTO statusupdates (complaint_id, status, admin_comment) VALUES (?, ?, ?)",
      [id, complaint.current_status, reply]
    );
    connection.release();
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to send reply" });
  }
});

// ✅ Test DB connection on startup
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log("✅ DB connected successfully");
    connection.release();
  } catch (err) {
    console.error("❌ DB connection failed:", err.message);
  }
})();


app.listen(5000, () => {console.log("✅ Server is running on port 5000")
  startEscalationService();
})
;
