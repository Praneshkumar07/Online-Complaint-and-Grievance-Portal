import { useState } from "react";
import './submitcomplaint.css';

const SubmitComplaint = () => {
  const [submissionType, setSubmissionType] = useState("Public");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [attachment, setAttachment] = useState(null);

  const handleFileChange = (e) => {
    setAttachment(e.target.files[0]);
  }

  // ✅ Updated handleSubmit with API call
  const handleSubmit = async (e) => {
    e.preventDefault();
    const complaintData = {
      submissionType,
      subject,
      description,
      attachment: attachment ? attachment.name : null // or handle actual file uploads later
    };

    try {
      const response = await fetch("http://localhost:5000/submit-complaint", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(complaintData)
      });
      
      const result = await response.json();
      alert(`${result.message}\nYour Complaint ID is: ${result.complaintId}`);

      if (response.ok) {
        alert(result.message);
        setSubmissionType("Public");
        setSubject("");
        setDescription("");
        setAttachment(null);
      } else {
        alert(result.message || "Failed to submit complaint");
      }
    } catch (err) {
      console.error("Error:", err);
      alert("Error submitting complaint");
    }
  };

  return (
    <div className="submit-container">
      <button className="back-button" onClick={() => window.history.back()}>
        ←
      </button>
      <h2>Submit Complaint</h2>

      <form onSubmit={handleSubmit}>
        <label>Submission Type</label>
        <div className="submission-type">
          <button
            type="button"
            className={submissionType === "Public" ? "active" : ""}
            onClick={() => setSubmissionType("Public")}
          >
            Public
          </button>
          <button
            type="button"
            className={submissionType === "Anonymous" ? "active" : ""}
            onClick={() => setSubmissionType("Anonymous")}
          >
            Anonymous
          </button>
        </div>

        <label>Complaint Details</label>
        <input
          type="text"
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
        />
        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <label>Attachments (Optional)</label>
        <div className="attachment-upload">
          <p>Add Media</p>
          <small>Attach images or videos to support your complaint.</small>
          <input type="file" onChange={handleFileChange} />
          <button type="button">Upload</button>
          {attachment && <p>File: {attachment.name}</p>}
        </div>

        <button type="submit" className="submit-btn">
          Submit Complaint
        </button>
        
      </form>
    </div>
  );
};
export default SubmitComplaint;
