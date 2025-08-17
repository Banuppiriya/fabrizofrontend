import React, { useEffect, useState } from 'react';
import api from '../utils/axiosInstance';
import CheckoutButton from '../components/CheckoutButton';

const Order = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      setOrders(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleSendPaymentRequest = async (orderId) => {
    try {
      const res = await api.post(`/orders/${orderId}/pay`);
      alert('Payment request sent!');
      fetchOrders();
    } catch (err) {
      console.error(err);
      alert('Error sending payment request.');
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      alert('Status updated!');
      fetchOrders();
    } catch (err) {
      console.error(err);
      alert('Failed to update status.');
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">All Orders</h1>

      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <div className="overflow-auto rounded shadow-sm border">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-3 text-left text-sm font-semibold">Order ID</th>
                <th className="p-3 text-left text-sm font-semibold">Customer</th>
                <th className="p-3 text-left text-sm font-semibold">Tailor</th>
                <th className="p-3 text-left text-sm font-semibold">Service</th>
                <th className="p-3 text-left text-sm font-semibold">Status</th>
                <th className="p-3 text-left text-sm font-semibold">Payment</th>
                <th className="p-3 text-left text-sm font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {orders.map((order) => {
                const orderId = order?._id;
                const email = order?.customer?.email;
                const amount = order?.service?.price;
                const serviceName = order?.service?.title;

                return (
                  <tr key={orderId} className="hover:bg-gray-50">
                    <td className="p-3 text-sm">{orderId?.slice(-6).toUpperCase()}</td>
                    <td className="p-3 text-sm">{order.customer?.username}</td>
                    <td className="p-3 text-sm">{order.tailor?.username || '—'}</td>
                    <td className="p-3 text-sm">
                      {serviceName} (${amount})
                    </td>
                    <td className="p-3 text-sm capitalize">{order.status}</td>
                    <td className="p-3 text-sm capitalize">{order.paymentStatus}</td>
                    <td className="p-3 text-sm space-y-2 flex flex-col items-start">
                      {!order.paymentRequestSent && (
                        <button
                          onClick={() => handleSendPaymentRequest(orderId)}
                          className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                          Request Payment
                        </button>
                      )}

                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(orderId, e.target.value)}
                        className="text-xs px-2 py-1 border rounded"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>

                      {/* Render CheckoutButton only when all data is available */}
                      {orderId && email && amount && serviceName && (
                        <CheckoutButton
                          orderId={orderId}
                          email={email}
                          amount={amount}
                          serviceName={serviceName}
                        />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Order;
