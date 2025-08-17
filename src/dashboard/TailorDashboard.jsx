import React, { useState, useEffect } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { showSuccess, showError } from '../utils/toast';
import api from '../utils/axiosInstance';

const SIDEBAR_LINKS = [
  { key: 'orders', label: 'Assigned Orders' },
  { key: 'services', label: 'Assigned Services' },
  { key: 'profile', label: 'Profile' },
  { key: 'contact', label: 'Contact Admin' },
];

const TailorDashboard = () => {
  const [activeSection, setActiveSection] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [services, setServices] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [contactSubmitting, setContactSubmitting] = useState(false);

  const statusOptions = ['pending', 'accepted', 'processing', 'completed', 'cancelled'];
  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    accepted: 'bg-blue-100 text-blue-800',
    processing: 'bg-purple-100 text-purple-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [ordersRes, servicesRes, profileRes] = await Promise.all([
        api.get('/tailor/me/orders'),
        api.get('/tailor/me/services'),
        api.get('/tailors/me')
      ]);
      
      setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : ordersRes.data.orders || []);
      setServices(Array.isArray(servicesRes.data) ? servicesRes.data : servicesRes.data.services || []);
      setProfile(profileRes.data.user || profileRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const { data } = await api.patch(`/tailor/me/orders/${orderId}`, { status: newStatus });
      setOrders(prev => prev.map(order => order._id === orderId ? data.order : order));
      showSuccess(`Order status updated to ${newStatus}`);
    } catch (error) {
      showError(error.response?.data?.message || 'Failed to update status');
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactSubmitting(true);
    try {
      await api.post('/contact', contactForm);
      showSuccess('Message sent successfully!');
      setContactForm({ name: '', email: '', phone: '', message: '' });
    } catch (error) {
      showError(error.response?.data?.message || 'Failed to send message');
    } finally {
      setContactSubmitting(false);
    }
  };

  const stats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    processingOrders: orders.filter(o => o.status === 'processing').length,
    completedOrders: orders.filter(o => o.status === 'completed').length,
    totalRevenue: orders.filter(o => o.status === 'completed').reduce((sum, order) => sum + (order.totalAmount || 0), 0)
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-600 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-300 mx-auto mb-4"></div>
          <p className="text-gray-300 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-600 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-700 border-r border-gray-800 shadow-lg flex flex-col py-8 px-4">
        <h2 className="text-2xl font-extrabold text-gray-100 mb-8 text-center">Tailor Dashboard</h2>
        <nav className="flex flex-col gap-2">
          {SIDEBAR_LINKS.map(link => (
            <button
              key={link.key}
              className={`w-full text-left px-4 py-3 rounded-lg font-semibold transition-colors duration-200 ${activeSection === link.key ? 'bg-gray-800 text-white shadow' : 'bg-gray-600 text-gray-300 hover:bg-gray-800'}`}
              onClick={() => setActiveSection(link.key)}
            >
              {link.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 sm:p-10 bg-gray-600">
        <ToastContainer position="top-right" theme="colored" />

        {/* Orders Section */}
        {activeSection === 'orders' && (
          <section>
            <h3 className="text-2xl font-bold text-gray-100 mb-6">My Assigned Orders</h3>
            <div className="bg-gray-700 shadow-xl rounded-lg p-6 border border-gray-500">
              <div className="overflow-x-auto rounded-lg border border-gray-500">
                <table className="min-w-full divide-y divide-gray-500">
                  <thead className="bg-gray-800">
                    <tr>
                      <th className="py-3 px-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">Order ID</th>
                      <th className="py-3 px-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">Customer</th>
                      <th className="py-3 px-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">Service</th>
                      <th className="py-3 px-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">Status</th>
                      <th className="py-3 px-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-500">
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-8 text-gray-400 text-lg font-medium">
                          <p className="mb-2">No assigned orders found.</p>
                          <p className="text-sm">You'll see new orders here once they are assigned to you.</p>
                        </td>
                      </tr>
                    ) : (
                      orders.map((order) => (
                        <tr key={order._id} className="hover:bg-gray-700 transition-colors duration-150 ease-in-out">
                          <td className="py-3 px-4 whitespace-nowrap text-sm font-mono text-gray-300">{order._id?.slice(-8).toUpperCase() || 'N/A'}</td>
                          <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-300">
                            <div>
                              <div><strong>Name:</strong> {order.customer?.username || order.customerName || 'N/A'}</div>
                              <div><strong>Email:</strong> {order.customer?.email || order.customerEmail || 'N/A'}</div>
                              <div><strong>Phone:</strong> {order.customerPhone || 'N/A'}</div>
                            </div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-300">{order.service?.title || 'N/A'}</td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              order.status === 'completed' ? 'bg-green-700 text-green-300' :
                              order.status === 'processing' ? 'bg-blue-700 text-blue-300' :
                              order.status === 'accepted' ? 'bg-purple-700 text-purple-300' :
                              order.status === 'pending' ? 'bg-yellow-700 text-yellow-300' :
                              'bg-gray-700 text-gray-300'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="flex flex-col gap-2">
                              {order.status === 'accepted' && (
                                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 px-3 rounded-md transition-colors duration-150" onClick={() => handleStatusChange(order._id, 'processing')}>Process</button>
                              )}
                              {order.status === 'processing' && (
                                <button className="w-full bg-green-600 hover:bg-green-700 text-white text-xs font-semibold py-2 px-3 rounded-md transition-colors duration-150" onClick={() => handleStatusChange(order._id, 'completed')}>Complete</button>
                              )}
                              <select value={order.status} onChange={(e) => handleStatusChange(order._id, e.target.value)} className="block w-full pl-3 pr-8 py-2 border border-gray-600 bg-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-gray-500 focus:border-gray-500 sm:text-sm appearance-none leading-tight" style={{ backgroundImage: `url('data:image/svg+xml,%3csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 20 20\' fill=\'none\'%3e%3cpath d=\'M7 7l3-3 3 3m0 6l-3 3-3-3\' stroke=\'%239CA3AF\' stroke-width=\'1.5\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3e%3c/svg%3e')`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1.25rem' }}>
                                {statusOptions.map((status) => (
                                  <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
                                ))}
                              </select>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Assigned Services Section */}
        {activeSection === 'services' && (
          <section>
            <h3 className="text-2xl font-bold text-gray-100 mb-6">My Assigned Services</h3>
            <div className="bg-gray-700 shadow-xl rounded-lg p-6 border border-gray-500">
              {servicesLoading ? (
                <div className="text-center py-8 text-gray-400">Loading services...</div>
              ) : servicesError ? (
                <div className="text-center py-8 text-red-400">{servicesError}</div>
              ) : assignedServices.length === 0 ? (
                <div className="text-center py-8 text-gray-400">No assigned services found.</div>
              ) : (
                <ul className="divide-y divide-gray-500">
                  {assignedServices.map((service) => (
                    <li key={service._id || service.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between">
                      <div>
                        <span className="font-semibold text-gray-300 text-lg">{service.title}</span>
                        <span className="ml-2 text-gray-400">{service.description}</span>
                      </div>
                      <span className="text-gray-400 text-sm">{service.price ? `LKR ${service.price}` : ''}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        {/* Profile Section */}
        {activeSection === 'profile' && (
          <section>
            <h3 className="text-2xl font-bold text-gray-100 mb-6">My Profile</h3>
            <div className="bg-gray-700 shadow-xl rounded-lg p-6 border border-gray-500">
              {profileLoading ? (
                <div className="text-center py-8 text-gray-400">Loading profile...</div>
              ) : profileError ? (
                <div className="text-center py-8 text-red-400">{profileError}</div>
              ) : !profile ? (
                <div className="text-center py-8 text-gray-400">Profile not found.</div>
              ) : (
                <div className="flex flex-col gap-4 text-gray-300">
                  <div><span className="font-semibold">Name:</span> {profile.username || profile.name}</div>
                  <div><span className="font-semibold">Email:</span> {profile.email}</div>
                  <div><span className="font-semibold">Phone:</span> {profile.phone || 'N/A'}</div>
                  <div><span className="font-semibold">Role:</span> {profile.role}</div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Contact Admin Section */}
        {activeSection === 'contact' && (
          <section>
            <h3 className="text-2xl font-bold text-gray-100 mb-6">Contact Admin</h3>
            <div className="bg-gray-700 shadow-xl rounded-lg p-6 border border-gray-500 max-w-xl">
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Name</label>
                  <input type="text" name="name" value={contactForm.name} onChange={handleContactChange} required className="w-full px-3 py-2 border border-gray-500 rounded-md focus:ring-gray-500 focus:border-gray-500 bg-gray-800 text-gray-200" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
                  <input type="email" name="email" value={contactForm.email} onChange={handleContactChange} required className="w-full px-3 py-2 border border-gray-500 rounded-md focus:ring-gray-500 focus:border-gray-500 bg-gray-800 text-gray-200" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Phone</label>
                  <input type="text" name="phone" value={contactForm.phone} onChange={handleContactChange} required className="w-full px-3 py-2 border border-gray-500 rounded-md focus:ring-gray-500 focus:border-gray-500 bg-gray-800 text-gray-200" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Message</label>
                  <textarea name="message" value={contactForm.message} onChange={handleContactChange} required rows={3} className="w-full px-3 py-2 border border-gray-500 rounded-md focus:ring-gray-500 focus:border-gray-500 bg-gray-800 text-gray-200" />
                </div>
                <button type="submit" disabled={contactSubmitting} className="w-full py-2 px-4 bg-gray-600 text-gray-200 rounded-md font-semibold hover:bg-gray-500 transition-colors">
                  {contactSubmitting ? 'Sending...' : 'Send Message'}
                </button>
                {contactSuccess && <div className="text-green-400 text-sm mt-2 text-center">{contactSuccess}</div>}
                {contactErrorMsg && <div className="text-red-400 text-sm mt-2 text-center">{contactErrorMsg}</div>}
              </form>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default TailorDashboard;
