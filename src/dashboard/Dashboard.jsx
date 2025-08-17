import React, { Suspense, lazy, useEffect, useState } from 'react';
import theme from '../theme.js';
import { FaUser, FaSignOutAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import TailorDashboard from './TailorDashboard.jsx';


import CustomerDashboard from './UserDashboard';

const AdminDashboard = lazy(() => import('./AdminDashboard.jsx'));

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      setUser(storedUser);
      if (!storedUser) {
        navigate('/login', { replace: true });
      }
    } catch (err) {
      console.error('Error parsing user from localStorage', err);
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    if (user && !['admin', 'tailor', 'customer'].includes(user.role)) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  if (!user) {
    // Show loading or null until user is checked
    return null;
  }

  const renderDashboardContent = () => {
    switch (user.role) {
      case 'admin':
        return (
          <Suspense fallback={<div>Loading...</div>}>
            <AdminDashboard />
          </Suspense>
        );
      case 'tailor':
        return <TailorDashboard />;
      case 'customer':
        return <CustomerDashboard />;
      default:
        return null; // Should never reach here because of useEffect redirect
    }
  };

  return (
    <div style={{ backgroundColor: theme.colors.background }} className="min-h-screen">
      <header
        style={{
          backgroundColor: theme.colors.white,
          borderBottom: `1px solid ${theme.colors.border}`,
        }}
        className="p-4 flex justify-between items-center"
      >
        <h1
          style={{ color: theme.colors.primary, fontFamily: theme.fonts.heading }}
          className="text-2xl font-bold"
        >
          Dashboard
        </h1>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <FaUser style={{ color: theme.colors.textSecondary }} />
            <span style={{ color: theme.colors.text }}>{user.username}</span>
          </div>
          <button
            onClick={handleLogout}
            style={{ color: theme.colors.error }}
            className="flex items-center space-x-1 hover:underline"
          >
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </header>
      <main className="p-6">{renderDashboardContent()}</main>
    </div>
  );
};

export default Dashboard;
