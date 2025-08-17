import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import {
  Home, LogIn, UserPlus, User, LockOpen,
  Menu, X, ShoppingCart, Info, Mail, LogOut, ChevronDown
} from 'lucide-react';
import DarkModeToggle from './DarkModeToggle';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState({ username: '', role: '', profilePicture: '' });

  const navigate = useNavigate();
  const location = useLocation();

  const navLinks = [
    { to: '/', text: 'Home', icon: <Home size={18} /> },
    { to: '/services', text: 'Services', icon: <Info size={18} /> },
    ...(user.role !== 'tailor' ? [{ to: '/contact', text: 'Contact', icon: <Mail size={18} /> }] : []),
  ];

  const authenticatedLinks = [
    { to: '/user', text: 'Orders', icon: <ShoppingCart size={18} /> },
    user.role === 'admin' && { to: '/admin', text: 'Admin', icon: <LockOpen size={18} /> },
    user.role === 'tailor' && { to: '/tailor', text: 'Dashboard', icon: <LockOpen size={18} /> },
  ].filter(Boolean);

  const unauthenticatedLinks = [
    { to: '/login', text: 'Login', icon: <LogIn size={18} /> },
    { to: '/register', text: 'Register', icon: <UserPlus size={18} /> },
  ];

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setIsAuthenticated(true);
        setUser({
          username: decoded.username || 'User',
          role: decoded.role || 'Member',
          profilePicture: decoded.profilePicture || ''
        });
      } catch (err) {
        console.error('Error decoding token:', err);
        setIsAuthenticated(false);
        setUser({ username: '', role: '', profilePicture: '' });
      }
    } else {
      setIsAuthenticated(false);
      setUser({ username: '', role: '', profilePicture: '' });
    }
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setUser({ username: '', role: '', profilePicture: '' });
    navigate('/login');
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3">
            <img 
              src="/src/assets/logo.gif" 
              alt="Fabrizo Logo" 
              className="w-8 h-8 rounded-lg object-cover"
            />
            <span className="text-xl font-bold bg-gradient-to-r from-gray-600 to-black bg-clip-text text-transparent">
              Fabrizo
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className="flex items-center space-x-2 text-gray-700 hover:text-gray-600 px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-indigo-50"
              >
                {link.icon}
                <span>{link.text}</span>
              </Link>
            ))}

            {isAuthenticated && authenticatedLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className="flex items-center space-x-2 text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-indigo-50"
              >
                {link.icon}
                <span>{link.text}</span>
              </Link>
            ))}

            {!isAuthenticated && unauthenticatedLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className="flex items-center space-x-2 text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-indigo-50"
              >
                {link.icon}
                <span>{link.text}</span>
              </Link>
            ))}

            {isAuthenticated && (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="hidden lg:flex flex-col items-end text-right">
                    <span className="text-sm font-medium text-gray-900">{user.username}</span>
                    <span className="text-xs text-gray-500 capitalize">{user.role}</span>
                  </div>
                  <div className="h-8 w-8 rounded-full border-2 border-indigo-500 flex items-center justify-center overflow-hidden bg-indigo-100 text-indigo-600 font-bold shadow-sm">
                    {user.profilePicture ? (
                      <img
                        src={user.profilePicture.startsWith('http')
                          ? user.profilePicture
                          : `http://localhost:5000${user.profilePicture}`}
                        alt="Profile"
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <User size={16} />
                    )}
                  </div>
                  <ChevronDown size={16} className="text-gray-500" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                    <Link
                      to="/profile"
                      className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <User size={16} />
                      <span>View Profile</span>
                    </Link>
                    <Link
                      to="/user"
                      className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <ShoppingCart size={16} />
                      <span>My Orders</span>
                    </Link>
                    <hr className="my-1" />
                    <button
                      onClick={() => { handleLogout(); setDropdownOpen(false); }}
                      className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={16} />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <DarkModeToggle />
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-700 hover:text-indigo-600 p-2 rounded-lg transition-colors"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-white rounded-lg shadow-lg mt-2">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-2 text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-indigo-50 block"
                >
                  {link.icon}
                  <span>{link.text}</span>
                </Link>
              ))}

              {isAuthenticated && authenticatedLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-2 text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-indigo-50 block"
                >
                  {link.icon}
                  <span>{link.text}</span>
                </Link>
              ))}

              {!isAuthenticated && unauthenticatedLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-2 text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-indigo-50 block"
                >
                  {link.icon}
                  <span>{link.text}</span>
                </Link>
              ))}

              {isAuthenticated && (
                <div className="pt-2 border-t border-gray-200">
                  <Link
                    to="/profile"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <User size={16} />
                    <span>View Profile</span>
                  </Link>
                  <Link
                    to="/user"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <ShoppingCart size={16} />
                    <span>My Orders</span>
                  </Link>
                  <button
                    onClick={() => { handleLogout(); setIsOpen(false); }}
                    className="flex w-full items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                </div>
              )}

              <div className="flex justify-center mt-2">
                <DarkModeToggle />
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;