import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../utils/axiosInstance';

const PaymentSuccessView = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const sessionId = queryParams.get('session_id');
  const orderId = queryParams.get('orderId');

  useEffect(() => {
    const verifyPayment = async () => {
      if (!sessionId) {
        console.error('No session ID found');
        return;
      }

      try {
        const response = await api.post('/payments/verify-payment', {
          sessionId,
        });
        
        console.log('Payment verified:', response.data);
        // You can add success message or redirect here
      } catch (error) {
        console.error('Payment verification failed:', error);
      }
    };

    verifyPayment();
  }, [sessionId]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg text-center">
        <h1 className="text-3xl font-bold text-green-600 mb-4">Payment Successful!</h1>
        <p className="text-gray-700 mb-2">Thank you for your payment.</p>
        {orderId && <p className="text-gray-600">Order ID: {orderId}</p>}
        <p className="text-gray-600 mt-4">You will be redirected shortly...</p>
      </div>
    </div>
  );
};

export default PaymentSuccessView;
