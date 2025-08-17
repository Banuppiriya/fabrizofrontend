import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';

const CustomerRoute = ({ isAuthenticated }) => {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

export default CustomerRoute;
