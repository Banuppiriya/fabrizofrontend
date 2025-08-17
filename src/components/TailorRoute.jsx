import React, { useEffect, useRef } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';

const TailorRoute = ({ isAuthenticated, isTailor }) => {
  const navigate = useNavigate();
  const hasNavigated = useRef(false);

  useEffect(() => {
    if (hasNavigated.current) return;

    if (!isAuthenticated) {
      hasNavigated.current = true;
      navigate('/login', { replace: true });
    } else if (!isTailor) {
      hasNavigated.current = true;
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, isTailor, navigate]);

  if (!isAuthenticated || !isTailor) {
    return <div>Redirecting...</div>;
  }

  return <Outlet />;
};

export default TailorRoute;
