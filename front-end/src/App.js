import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Signup from './signup';
import Login from './login';
import Home from './home';
import Dashboard from "./Dashboard";
import SubmitComplaint from "./submitcomplaint";
import Status from "./Status";
import ComplaintHistory from "./components/ComplaintHistory";
import AdminDashboard from './AdminDashboard';
import AdminComplaintDetails from './AdminComplaintDetails';
 
const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/submitcomplaint" element={<SubmitComplaint />} />
        <Route path="/Status" element={<Status />} />
        <Route path="/components/ComplaintHistory" element={<ComplaintHistory />} />
        <Route path="/AdminDashboard" element={<AdminDashboard />} />
        <Route path="/AdminComplaintDetails" element={<AdminComplaintDetails />} />

      </Routes>
    </Router>
  );
}
 
export default App;