import React from 'react';
import { Navigate } from 'react-router-dom';
import PatientDashboard from './PatientDashboard';
import ReceptionDashboard from './ReceptionDashboard';
import DoctorDashboard from './DoctorDashboard';
import AIScientistDashboard from './AIScientistDashboard';
import AdminDashboard from './AdminDashboard';

interface DashboardProps {
  userType: string | null;
}

const Dashboard: React.FC<DashboardProps> = ({ userType }) => {
  switch (userType) {
    case 'Patient':
      return <PatientDashboard />;
    case 'Reception':
      return <ReceptionDashboard />;
    case 'Doctor':
      return <DoctorDashboard />;
    case 'AI Scientist':
      return <AIScientistDashboard />;
    case 'Admin':
      return <AdminDashboard />;
    default:
      return <Navigate to="/login" />;
  }
};

export default Dashboard;
