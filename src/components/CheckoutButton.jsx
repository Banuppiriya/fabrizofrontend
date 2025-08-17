import React, { useEffect } from 'react';
import api from '../utils/axiosInstance';

// Load Stripe.js script (you can also load this once in your app root
const loadStripeScript = () => {
  if (!window.Stripe) {
    const script = document.createElement('script');
    script.src = 'https://js.stripe.com/v3/';
    script.async = true;
    document.body.appendChild(script);
  }
};

const CheckoutButton = ({ orderId, email, amount, serviceName }) => {
  useEffect(() => {
    loadStripeScript();
    console.log('CheckoutButton props:', { orderId, email, amount, serviceName });
  }, []);

  const handleCheckout = async () => {
    if (!orderId || !email || !amount || !serviceName) {
      alert('Missing order details. Cannot proceed to checkout.');
      return;
    }

    if (!window.Stripe) {
      alert('Stripe.js has not loaded yet. Please try again.');
      return;
    }

    // Create a Checkout Session on your backend using the correct endpoint
    try {
      const response = await api.post('/payments/initial-payment', {
        orderId,
        amount: amount * 0.5, // Assuming initial payment is 50%
        paymentType: 'initial',
      });

      const session = response.data;

      if (!session.url) {
        alert('Error creating checkout session.');
        return;
      }

      // Redirect to Stripe Checkout page
      window.location.href = session.url;
    } catch (err) {
      alert('Failed to initiate payment: ' + err.message);
    }
  };

  return (
    <button
      onClick={handleCheckout}
      className="text-xs px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700"
    >
      Checkout
    </button>
  );
};
export default CheckoutButton;
