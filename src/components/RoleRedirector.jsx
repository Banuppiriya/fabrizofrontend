import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const RoleRedirector = ({ authState }) => {
  const navigate = useNavigate();
  const hasRedirected = useRef(false);

  useEffect(() => {
    if (hasRedirected.current) return;

    if (!authState.isAuthenticated) {
      hasRedirected.current = true;
      navigate('/', { replace: true });
      return;
    }

    switch (authState.role) {
      case 'admin':
        hasRedirected.current = true;
        navigate('/admin', { replace: true });
        break;
      case 'tailor':
        hasRedirected.current = true;
        navigate('/tailor', { replace: true });
        break;
      case 'user':
      case 'customer':
        hasRedirected.current = true;
        navigate('/user', { replace: true });
        break;
      default:
        hasRedirected.current = true;
        navigate('/', { replace: true });
    }
  }, [authState, navigate]);

  return null;
};

export default RoleRedirector;
