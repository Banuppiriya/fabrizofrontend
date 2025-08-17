import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/axiosInstance';
import loginImage from '../assets/logiin.jpg';
import { Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasRedirected, setHasRedirected] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { login, user } = useAuth();

  const getRedirectPath = (role) => {
    switch (role) {
      case 'admin':
        return '/admin';
      case 'tailor':
        return '/tailor';
      case 'user':
      case 'customer':
        return '/';
      default:
        return '/';
    }
  };

  useEffect(() => {
    if (location.pathname === '/login') {
      setHasRedirected(false);
    }
  }, [location.pathname]);

  useEffect(() => {
    if (!user || hasRedirected || location.pathname !== '/login') return;

    const redirectPath = getRedirectPath(user.role);
    if (redirectPath && location.pathname !== redirectPath) {
      setHasRedirected(true);
      navigate(redirectPath, { replace: true });
    }
  }, [user, hasRedirected, location.pathname, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const email = formData.email.trim().toLowerCase();
      const password = formData.password;

      if (!email || !password) {
        setError('Please provide both email and password');
        setLoading(false);
        return;
      }

      localStorage.removeItem('token');
      localStorage.removeItem('user');

      const response = await api.post('/auth/login', { email, password });
      const { data } = response;

      if (!data?.token || !data?.user) {
        throw new Error('Invalid response from server');
      }

      const success = await login({
        token: data.token,
        user: {
          ...data.user,
          lastLogin: new Date().toISOString(),
        },
      });

      if (!success) throw new Error('Failed to initialize session');

      toast.success('Login successful!');
      setHasRedirected(true);
    } catch (err) {
      console.error('Login error:', err);
      let errorMsg = 'Login failed. Please try again later.';

      if (err.response) {
        if (err.response.status === 400) {
          errorMsg = err.response.data?.message || 'Please check your input and try again.';
        } else if (err.response.status === 500) {
          errorMsg = 'Server error. Please try again later.';
        } else {
          errorMsg = err.response.data?.message || 'Invalid credentials.';
        }
        setFormData((prev) => ({ ...prev, password: '' }));
      } else if (err.request) {
        errorMsg = 'Unable to reach the server. Please check your internet connection.';
      }

      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center font-['Montserrat']"
      style={{ backgroundImage: `url(${loginImage})` }}
    >
      <div className="bg-white bg-opacity-95 p-8 rounded-xl shadow-2xl w-full max-w-md backdrop-blur-sm">
        <h2 className="text-4xl font-bold mb-6 text-center text-[#1C1F43] font-['Playfair_Display']">
          Welcome Back
        </h2>
        {error && (
          <p className="bg-red-100 text-red-700 p-3 rounded-lg mb-4 text-center border border-red-300 font-medium">
            {error}
          </p>
        )}
        <form onSubmit={handleSubmit} className="space-y-6" autoComplete="off">
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B26942] focus:border-[#B26942] text-[#3B3F4C]"
            placeholder="Email Address"
          />
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B26942] focus:border-[#B26942] text-[#3B3F4C]"
            placeholder="Password"
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center">
              <input type="checkbox" className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
              <span className="ml-2 text-sm text-gray-600">Remember me</span>
            </label>
            <Link to="/forgot-password" className="text-sm text-indigo-600 hover:text-indigo-500">
              Forgot password?
            </Link>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 rounded-lg font-medium hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin h-5 w-5 mr-2 inline" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
          <p className="text-center text-sm text-gray-600 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-indigo-600 hover:underline">
              Sign up here
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
