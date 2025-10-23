const API_BASE = "http://localhost:5000/api";

const apiRequest = async (url, options = {}) => {
  try {
    const response = await fetch(`${API_BASE}${url}`, options);
    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch (e) { /* Ignore */ }
      throw new Error(errorMessage);
    }
    if (url.includes('/export/')) return response;
    return response.json();
  } catch (error) {
    console.error("API Request Failed:", error);
    throw error;
  }
};

export const getOverview = () => apiRequest("/overview");
export const getComplaints = () => apiRequest("/complaints");
export const getTrends = () => apiRequest("/reports/trends");

export const updateComplaintStatus = (id, status) => {
  return apiRequest(`/complaints/${id}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
};

export const sendComplaintReply = (id, reply) => {
  return apiRequest(`/complaints/${id}/reply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reply }),
  });
};

export const exportAsCSV = () => window.open(`${API_BASE}/reports/export/csv`);
export const exportAsPDF = () => window.open(`${API_BASE}/reports/export/pdf`);