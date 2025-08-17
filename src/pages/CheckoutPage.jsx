import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import CheckoutButton from '../components/CheckoutButton';

const CheckoutPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    const stateOrder = location.state?.order;

    if (stateOrder) {
      console.log("✅ Received order from navigation:", stateOrder);
      setOrder(stateOrder);
      localStorage.setItem('checkoutOrder', JSON.stringify(stateOrder));
    } else {
      const saved = localStorage.getItem('checkoutOrder');
      if (saved) {
        const parsed = JSON.parse(saved);
        console.log("🕵️ Fallback to saved order:", parsed);
        setOrder(parsed);
      } else {
        alert('No order details found. Please place an order first.');
        navigate('/order');
      }
    }
  }, [location.state, navigate]);

  if (!order) {
    return <div className="text-center mt-10">Loading checkout...</div>;
  }

  const orderId = order._id;
  const email = order.customerEmail;
  const amount = order.totalAmount;
  const serviceName = order.serviceTitle || order.service?.title || 'Service';

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <div className="flex-grow flex items-center justify-center">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-4xl font-bold text-center mb-8 text-indigo-700">Checkout</h1>
          <div className="space-y-4 text-gray-800 text-lg">
            <p><strong>Order ID:</strong> {orderId}</p>
            <p><strong>Service:</strong> {serviceName}</p>
            <p><strong>Amount:</strong> LKR {amount?.toLocaleString()}</p>
            <p><strong>Customer Email:</strong> {email}</p>
          </div>
          <div className="mt-8 flex justify-center">
            <CheckoutButton
              orderId={orderId}
              email={email}
              amount={amount}
              serviceName={serviceName}
            />
          </div>
        </div>
      </div>

      <footer className="bg-gray-800 text-white text-center py-4 mt-auto">
        &copy; {new Date().getFullYear()} Your Company Name. All rights reserved.
      </footer>
    </div>
  );
};

export default CheckoutPage;
