import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles, redirectTo = '/login' }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate(redirectTo, { state: { from: location }, replace: true });
      } else if (allowedRoles && !allowedRoles.includes(user.role)) {
        const redirectPath = user.role === 'admin' ? '/admin/dashboard' :
                            user.role === 'tailor' ? '/tailor/dashboard' :
                            '/services';
        navigate(redirectPath, { replace: true });
      }
    }
  }, [user, loading, allowedRoles, redirectTo, location, navigate]);

  if (loading || !user || (allowedRoles && !allowedRoles.includes(user.role))) {
    return null; // Prevent rendering until navigation is complete
  }

  return children;
};

export default ProtectedRoute;
