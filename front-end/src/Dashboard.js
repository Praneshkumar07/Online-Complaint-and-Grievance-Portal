import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from "react-router-dom";

import Navbar from './components/Navbar';
import './dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();

  return (
    <div>
      <Navbar />
      <div className="featured">
              <div className='container'>
                  <div className='left'>
                    <br></br>
                    <br></br>
                      <center><h1 >Welcome</h1></center>
                      <br></br>
                      <br></br>
                      <br></br>
                      <br></br>

                      <p>
                           Our portal allows you to easily submit and track your complaints online. 
                           We make sure your issues reach the right authorities quickly and efficiently.
                      </p> 
                      <br></br>
                      <br></br>
                      <br></br>

                      <center>
                      <Link to="/submitcomplaint" className='linksto'>
                      <button className="submit-button" >
                          Submit Complaint 
                      </button>
                      </Link>
                      </center>
                  </div>
                  <div className='right'>
                      <img src='/images/cb.jpg' alt='' />
                  </div>
              </div>
          </div>
    </div>
  );
};

export default Dashboard;
