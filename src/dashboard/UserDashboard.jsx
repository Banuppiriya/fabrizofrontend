import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../utils/axiosInstance';

const SIDEBAR_LINKS = [
  { key: 'profile', label: 'Profile' },
  { key: 'orders', label: 'Orders' },
  { key: 'tailors', label: 'Our Tailors' },
];

const UserDashboard = () => {
  const [activeSection, setActiveSection] = useState('profile');
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [tailors, setTailors] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [editProfile, setEditProfile] = useState(false);
  const [editData, setEditData] = useState({ username: '', email: '', phone: '', address: '' });

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [profileRes, orderRes, tailorRes] = await Promise.all([
        api.get('/user/profile'),
        api.get('/user/orders'),
        api.get('/user/tailors')
      ]);

      if (profileRes.data) {
        const userData = {
          username: profileRes.data.username || profileRes.data.name || '',
          email: profileRes.data.email || '',
          phone: profileRes.data.phone || '',
          address: profileRes.data.address || '',
        };
        setProfile(userData);
      }

      if (orderRes.data) {
        setOrders(Array.isArray(orderRes.data) ? orderRes.data : []);
      }

      if (tailorRes.data) {
        setTailors(Array.isArray(tailorRes.data) ? tailorRes.data : []);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        setProfile(null);
      } else {
        setError(err.response?.data?.message || 'Failed to load dashboard data.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (profile && editProfile) {
      setEditData({
        username: profile.username || '',
        email: profile.email || '',
        phone: profile.phone || '',
        address: profile.address || '',
      });
    }
  }, [profile, editProfile]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/user/profile', editData);
      const updatedUser = {
        username: res.data.username || res.data.name || '',
        email: res.data.email || '',
        phone: res.data.phone || '',
        address: res.data.address || '',
      };
      setProfile(updatedUser);
      setEditProfile(false);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    }
  };

  const handleDeleteProfile = async () => {
    if (!window.confirm('Are you sure you want to delete your profile? This action cannot be undone.')) return;
    try {
      await api.delete('/user/profile');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete profile.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <div className="text-xl font-semibold text-gray-700 animate-pulse">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen bg-red-50 py-10">
        <div className="text-center text-red-700 text-lg p-6 bg-white rounded-lg shadow-md">
          <p className="font-bold mb-2">Error!</p>
          <p>{error}</p>
          <button 
            onClick={fetchDashboardData}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-white border-r border-gray-200 shadow-lg flex flex-col py-8 px-4">
        <h2 className="text-2xl font-extrabold text-gray-700 mb-8 text-center">User Dashboard</h2>
        <nav className="flex flex-col gap-2">
          {SIDEBAR_LINKS.map(link => {
            let count = null;
            if (link.key === 'orders') count = orders.length;
            if (link.key === 'tailors') count = tailors.length;
            return (
              <button
                key={link.key}
                className={`w-full text-left px-4 py-3 rounded-lg font-semibold transition-colors duration-200 ${activeSection === link.key ? 'bg-indigo-700 text-white shadow' : 'bg-gray-100 text-indigo-700 hover:bg-indigo-100'}`}
                onClick={() => setActiveSection(link.key)}
              >
                {link.label}
                {count !== null && count > 0 && (
                  <span className="ml-2 inline-block bg-indigo-100 text-gray-700 text-xs font-bold px-2 py-1 rounded-full">{count}</span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="flex-1 p-6 sm:p-10">
        {activeSection === 'profile' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Profile Information</h2>
            {editProfile ? (
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Username</label>
                  <input
                    type="text"
                    value={editData.username}
                    onChange={(e) => setEditData({...editData, username: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input
                    type="email"
                    value={editData.email}
                    onChange={(e) => setEditData({...editData, email: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <input
                    type="text"
                    value={editData.phone}
                    onChange={(e) => setEditData({...editData, phone: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Address</label>
                  <input
                    type="text"
                    value={editData.address}
                    onChange={(e) => setEditData({...editData, address: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                  />
                </div>
                <div className="flex space-x-4">
                  <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">
                    Save Changes
                  </button>
                  <button type="button" onClick={() => setEditProfile(false)} className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400">
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div>
                  <strong>Username:</strong> {profile.username}
                </div>
                <div>
                  <strong>Email:</strong> {profile.email}
                </div>
                <div>
                  <strong>Phone:</strong> {profile.phone || 'Not provided'}
                </div>
                <div>
                  <strong>Address:</strong> {profile.address || 'Not provided'}
                </div>
                <div className="flex space-x-4 mt-6">
                  <button onClick={() => setEditProfile(true)} className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">
                    Edit Profile
                  </button>
                  <button onClick={handleDeleteProfile} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">
                    Delete Profile
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeSection === 'orders' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Your Orders</h2>
            {orders.length === 0 ? (
              <p className="text-gray-600">No orders found.</p>
            ) : (
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order._id} className="border rounded-lg p-4">
                    <h3 className="font-semibold text-lg">Order #{order._id}</h3>
                    <p className="text-sm text-gray-600">Status: {order.status}</p>
                    <p className="text-sm text-gray-600">Total: ${order.totalAmount}</p>
                    <p className="text-sm text-gray-600">Date: {new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === 'tailors' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Our Tailors</h2>
            {tailors.length === 0 ? (
              <p className="text-gray-600">No tailors available.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tailors.map(tailor => (
                  <div key={tailor._id} className="border rounded-lg p-4">
                    <h3 className="font-semibold text-lg">{tailor.username}</h3>
                    <p className="text-sm text-gray-600">{tailor.email}</p>
                    <p className="text-sm text-gray-600">{tailor.phone || 'No phone provided'}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default UserDashboard;
