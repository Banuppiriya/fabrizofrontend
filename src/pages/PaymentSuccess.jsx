import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../utils/axiosInstance'; // Your axios instance or fetch wrapper

const PaymentSuccess = () => {
  const [loading, setLoading] = useState(true);
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [error, setError] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Extract the session_id from the URL query string
  const queryParams = new URLSearchParams(location.search);
  const sessionId = queryParams.get('session_id');

  useEffect(() => {
    if (!sessionId) {
      setError('No session ID found.');
      setLoading(false);
      return;
    }

    // Call backend to verify session and payment status
    const verifyPayment = async () => {
      try {
        const response = await api.get(`/api/verify-checkout-session?session_id=${sessionId}`);
        setPaymentDetails(response.data);
      } catch (err) {
        setError('Failed to verify payment. Please contact support.');
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [sessionId]);

  if (loading) return <p>Verifying payment, please wait...</p>;
  if (error) return (
    <div className="text-red-600">
      <p>{error}</p>
      <button onClick={() => navigate('/')}>Go Home</button>
    </div>
  );

  return (
    <div className="max-w-lg mx-auto p-6 bg-white shadow rounded text-center">
      <h1 className="text-3xl font-bold mb-4 text-green-600">Payment Successful!</h1>
      <p>Thank you for your payment.</p>
      <p><strong>Order ID:</strong> {paymentDetails?.metadata?.orderId || 'N/A'}</p>
      <p><strong>Amount Paid:</strong> LKR {(paymentDetails?.amount_total / 100).toLocaleString()}</p>
      <button
        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded"
        onClick={() => navigate('/')}
      >
        Back to Home
      </button>
    </div>
  );
};

export default PaymentSuccess;
