import React, { useEffect, useState, useCallback } from "react";
import './components/AdminDashboard.css'; // Adjust path if needed
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title } from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';

import * as api from './apiService'; // Import the new api service

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title);

const AdminDashboard = () => {
  const [overview, setOverview] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [trends, setTrends] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [replyInputs, setReplyInputs] = useState({});

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [overviewData, complaintsData, trendsData] = await Promise.all([
        api.getOverview(),
        api.getComplaints(),
        api.getTrends()
      ]);
      
      setOverview(overviewData);
      setComplaints(complaintsData);
      setTrends(trendsData.trends);
      
    } catch (err) {
      setError(err.message || "Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.updateComplaintStatus(id, status);
      loadDashboardData(); // Refresh all data
    } catch (err) {
      setError(err.message || "Failed to update status.");
    }
  };

  const handleReplyChange = (id, text) => {
    setReplyInputs(prev => ({ ...prev, [id]: text }));
  };

  const handleSendReply = async (id) => {
    const replyText = replyInputs[id];
    if (!replyText || replyText.trim() === "") return;

    try {
      await api.sendComplaintReply(id, replyText);
      setReplyInputs(prev => ({ ...prev, [id]: "" }));
      const complaintsData = await api.getComplaints();
      setComplaints(complaintsData);
    } catch (err) {
      setError(err.message || "Failed to send reply.");
    }
  };

  // Chart data formatters
  const getStatusChartData = () => ({
    labels: trends.byStatus.map(d => d.status),
    datasets: [{
      label: 'Complaints by Status',
      data: trends.byStatus.map(d => d.count),
      backgroundColor: ['#fff9e6', '#e6f7ff', '#e6fff0', '#ffe6e6', '#f0f0f0'],
      borderColor: ['#f39c12', '#3498db', '#2ecc71', '#e74c3c', '#808080'],
      borderWidth: 2,
      hoverOffset: 4
    }],
  });

  const getCategoryChartData = () => ({
    labels: trends.byCategory.map(d => d.category),
    datasets: [{
      label: 'Complaints by Category',
      data: trends.byCategory.map(d => d.count),
      backgroundColor: 'rgba(54, 162, 235, 0.2)',
      borderColor: 'rgba(54, 162, 235, 1)',
      borderWidth: 1
    }],
  });

  const getTimeChartData = () => ({
    labels: trends.byTime.map(d => new Date(d.date).toLocaleDateString()),
    datasets: [{
      label: 'Complaints per Day (Last 30 Days)',
      data: trends.byTime.map(d => d.count),
      fill: true,
      backgroundColor: 'rgba(75, 192, 192, 0.2)',
      borderColor: 'rgba(75, 192, 192, 1)',
      tension: 0.1
    }],
  });

  if (loading) {
    return <div className="dashboard-container"><div className="loading-spinner">Loading...</div></div>;
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h2>Admin Dashboard</h2>
        <div className="export-buttons">
          <button onClick={api.exportAsCSV}>Export as CSV</button>
          <button onClick={api.exportAsPDF}>Export as PDF</button>
        </div>
      </header>

      {error && (
        <div className="error-bar">
          <strong>Error:</strong> {error}
          <button onClick={() => setError(null)}>&times;</button>
        </div>
      )}

      <section className="overview-cards">
        <div className="overview-card">
          <h3>📊 Total Complaints</h3>
          <p>{overview?.total || 0}</p>
        </div>
        <div className="overview-card">
          <h3>⏳ New & Pending</h3>
          <p>{overview?.pending || 0}</p>
        </div>
        <div className="overview-card">
          <h3>⚙️ In Progress</h3>
          <p>{overview?.progress || 0}</p>
        </div>
        <div className="overview-card">
          <h3>✔️ Resolved</h3>
          <p>{overview?.resolved || 0}</p>
        </div>
      </section>

      <section className="reports-section">
        <h3>Reports & Trends</h3>
        <div className="charts-grid">
          <div className="chart-container">
            <h4>Complaints by Status</h4>
            {trends && <Doughnut data={getStatusChartData()} options={{ responsive: true, maintainAspectRatio: true }} />}
          </div>
          <div className="chart-container">
            <h4>Complaints by Category</h4>
            {trends && <Bar data={getCategoryChartData()} options={{ responsive: true, maintainAspectRatio: true }} />}
          </div>
          <div className="chart-container-full">
            <h4>Complaints Over Time (30 Days)</h4>
            {trends && <Line data={getTimeChartData()} options={{ responsive: true, maintainAspectRatio: false }} />}
          </div>
        </div>
      </section>

      <section className="table-wrapper">
        <h3>Complaint Management</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Status</th>
              <th>Last Reply</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {complaints.length > 0 ? complaints.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.title}</td>
                <td>
                  <span className={`status-badge status-status-${c.status.replace(/\s+/g, '-')}`}>
                    {c.status}
                  </span>
                </td>
                <td>{c.admin_reply || "—"}</td>
                <td className="actions-cell">
                  <div className="action-group">
                    <select
                      onChange={(e) => handleStatusUpdate(c.id, e.target.value)}
                      value={c.status}
                      className="action-select"
                    >
                      <option value="New">New</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Rejected">Rejected</option>
                      {/* This option will now work! */}
                      <option value="Escalated">Escalated</option>
                    </select>
                  </div>
                  <div className="action-group reply-group">
                    <input
                      type="text"
                      placeholder="Type reply..."
                      className="action-input"
                      value={replyInputs[c.id] || ""}
                      onChange={(e) => handleReplyChange(c.id, e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendReply(c.id)}
                    />
                    <button className="action-button" onClick={() => handleSendReply(c.id)}>Send</button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="5">No complaints found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
};

export default AdminDashboard;