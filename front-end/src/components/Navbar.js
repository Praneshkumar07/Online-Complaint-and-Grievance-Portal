import React from 'react'
import { useNavigate } from "react-router-dom";
import './Navbar.css'

const Navbar = () => {

  const navigate = useNavigate();

  const handleLogout = () => {
    // Optional: clear auth data
    // localStorage.removeItem("token");

    navigate("/");
  };

  return (
    <div className='navbar'>
        <div className='container'>

            <div className='logo'>Online Complaint and Grievance Portal</div>
            <div className='links'>
                      {/* <button onClick={() => navigate('/submitcomplaint')}>Submit Complaint</button> */}
                      <button onClick={() => navigate('/Status')}>Track Complaints</button>
                      <button onClick={() => navigate("/components/ComplaintHistory")}>My Complaints</button>
                      <button onClick={() => alert('Profile page coming soon!')}>Profile</button>
                {/* <span>My Complaints</span>
                <span>Status</span>
                <span>Profile</span> */}
                <button onClick={handleLogout}>Logout</button>
            </div>

        </div>
        
    </div>

  )
}

export default Navbar