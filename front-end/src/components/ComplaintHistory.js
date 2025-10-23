import React, { useEffect, useState } from "react";
import axios from "axios";
import "./ComplaintHistory.css"; // ✅ Import CSS

const ComplaintHistory = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const res = await axios.get("http://localhost:5000/complaints");
        setComplaints(res.data);
      } catch (err) {
        console.error("Error fetching complaints:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchComplaints();
  }, []);

  if (loading) return <p className="no-data">Loading...</p>;

  return (
    <div className="history-container">
      <h2 className="history-title">📜 Complaint History</h2>
      {complaints.length === 0 ? (
        <p className="no-data">No complaints found.</p>
      ) : (
        <table className="complaints-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Submission Type</th>
              <th>Subject</th>
              <th>Description</th>
              <th>Attachment</th>
              <th>Status</th>
              <th>Created At</th>
            </tr>
          </thead>
          <tbody>
            {complaints.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.submission_type}</td>
                <td>{c.subject}</td>
                <td>{c.description}</td>
                <td>
                  {c.attachment ? (
                    <a
                      href={c.attachment}
                      target="_blank"
                      rel="noreferrer"
                      className="link"
                    >
                      View
                    </a>
                  ) : (
                    "No attachment"
                  )}
                </td>
                <td className={`status ${c.current_status}`}>
                  {c.current_status}
                </td>
                <td>{new Date(c.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ComplaintHistory;
