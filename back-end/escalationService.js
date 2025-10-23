import cron from "node-cron";
import pool from "./Service.js";

const ESCALATION_DAYS = 15; // Escalate after 7 days

const checkAndEscalateComplaints = async () => {
  console.log(`[${new Date().toISOString()}] Running escalation check...`);
  let connection;
  try {
    connection = await pool.getConnection();
    const [overdueComplaints] = await connection.execute(
      `
      SELECT id 
      FROM complaints 
      WHERE 
        current_status IN ('New', 'Under Review') AND
        created_at < (NOW() - INTERVAL ? DAY)
    `,
      [ESCALATION_DAYS]
    );

    if (overdueComplaints.length === 0) {
      console.log("No complaints to escalate.");
      connection.release();
      return;
    }
    console.log(`Found ${overdueComplaints.length} complaints to escalate.`);

    for (const complaint of overdueComplaints) {
      console.log(`Escalating complaint #${complaint.id}...`);
      
      // This update will now succeed
      await connection.execute(
        `UPDATE complaints SET current_status = 'Escalated' WHERE id = ?`,
        [complaint.id]
      );

      // This insert will also succeed
      await connection.execute(
        `INSERT INTO statusupdates (complaint_id, status, admin_comment) VALUES (?, 'Escalated', 'This complaint has been automatically escalated due to no resolution.')`,
        [complaint.id]
      );
    }
    connection.release();
  } catch (error) {
    console.error("Error during escalation check:", error);
    if (connection) connection.release();
  }
};

export const startEscalationService = () => {
  cron.schedule("0 * * * *", checkAndEscalateComplaints); // Runs every hour
  console.log("🕓 Escalation service scheduled to run every hour.");
};