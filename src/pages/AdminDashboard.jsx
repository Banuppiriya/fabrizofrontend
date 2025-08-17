import React, { useEffect, useState } from 'react';
import { FaEnvelope, FaPhone, FaMapMarkerAlt } from 'react-icons/fa';
import api from '../utils/axiosInstance';

const AdminDashboard = () => {
  const [contactMessages, setContactMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchContactMessages();
  }, []);

  const fetchContactMessages = async () => {
    try {
      const response = await api.get('/admin/contact-messages');
      setContactMessages(response.data.messages || []);
    } catch (error) {
      setError('Failed to load contact messages');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/admin/contact-messages/${id}/mark-read`);
      setContactMessages(prev => prev.map(msg => 
        msg.id === id ? { ...msg, read: true } : msg
      ));
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/contact-messages/${id}`);
      setContactMessages(prev => prev.filter(msg => msg.id !== id));
    } catch (error) {
      console.error('Failed to delete message:', error);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-center">{error}</div>;
  }

  return (
    <div className="bg-gradient-to-br from-gray-100 to-gray-200 min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Dashboard - Contact Messages</h1>
        
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-semibold text-gray-700 mb-6">Contact Messages</h2>
          
          {contactMessages.length === 0 ? (
            <p className="text-gray-600">No contact messages yet.</p>
          ) : (
            <div className="space-y-4">
              {contactMessages.map((message) => (
                <div key={message.id} className="border border-gray-200 rounded-lg p-4 bg-white">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-gray-800">{message.name}</h3>
                      <p className="text-gray-600">{message.email}</p>
                      <p className="text-gray-700 mt-2">{message.message}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {new Date(message.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleMarkAsRead(message.id)}
                        className="px-3 py-1 bg-blue-500 text-white rounded text-sm"
                      >
                        Mark as Read
                      </button>
                      <button
                        onClick={() => handleDelete(message.id)}
                        className="px-3 py-1 bg-red-500 text-white rounded text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
