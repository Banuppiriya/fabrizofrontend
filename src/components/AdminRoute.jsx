import React, { useEffect, useRef } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';

const AdminRoute = ({ isAuthenticated, isAdmin }) => {
  const navigate = useNavigate();
  const hasNavigated = useRef(false);

  useEffect(() => {
    if (hasNavigated.current) return;

    if (!isAuthenticated) {
      hasNavigated.current = true;
      navigate('/login', { replace: true });
    } else if (!isAdmin) {
      hasNavigated.current = true;
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  if (!isAuthenticated || !isAdmin) {
    return <div>Redirecting...</div>;
  }

  return <Outlet />;
};

export default AdminRoute;
