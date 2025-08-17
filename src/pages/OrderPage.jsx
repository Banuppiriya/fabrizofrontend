import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/axiosInstance'; 
import { Loader2, XCircle, ArrowRight } from 'lucide-react';
import { jwtDecode } from 'jwt-decode';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const OrderPage = () => {
  const [services, setServices] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    quantity: 1,
    specialInstructions: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerAddress: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  const { userRole, userId } = useMemo(() => {
    if (!token) return { userRole: null, userId: null };
    try {
      const decoded = jwtDecode(token);
      return { userRole: decoded.role, userId: decoded.id };
    } catch {
      return { userRole: null, userId: null };
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      navigate('/login', { replace: true });
    }
  }, [token, navigate]);

  const fetchServices = useCallback(async () => {
    try {
      const { data } = await api.get('/services');
      setServices(Array.isArray(data.services) ? data.services : []);
    } catch {
      setError('Failed to load services.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const selectedService = useMemo(() => 
    services.find((s) => s._id === selectedServiceId) || null,
    [selectedServiceId, services]
  );

  const totalPrice = useMemo(() => 
    selectedService?.price ? selectedService.price * formData.quantity : 0,
    [selectedService, formData.quantity]
  );

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'quantity' ? Math.max(1, Number(value)) : value
    }));
  }, []);

  const validateForm = useCallback(() => {
    const required = ['customerName', 'customerEmail', 'customerPhone', 'customerAddress'];
    const missing = required.filter(field => !formData[field].trim());
    
    if (!selectedServiceId) missing.push('service');
    if (formData.quantity <= 0) missing.push('quantity');
    
    return missing;
  }, [formData, selectedServiceId]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    
    const missingFields = validateForm();
    if (missingFields.length > 0) {
      toast.error(`Please fill: ${missingFields.join(', ')}`);
      return;
    }

    if (!totalPrice || isNaN(totalPrice)) {
      toast.error('Invalid total price. Please choose a valid service.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await api.post('/orders', {
        userId,
        service: selectedServiceId,
        ...formData,
        totalAmount: totalPrice,
      });

      toast.success('Order placed successfully! Redirecting to payment...');
      setTimeout(() => {
        navigate('/checkout', { state: { order: response.data.order } });
      }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order.');
    } finally {
      setIsSubmitting(false);
    }
  }, [userId, selectedServiceId, formData, totalPrice, validateForm, navigate]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 text-gray-700">
        <Loader2 className="animate-spin mb-4 text-gray-600" size={48} />
        <p className="text-gray-600">Loading services...</p>
      </div>
    );
  }

  if (userRole !== 'customer') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 text-gray-700">
        <XCircle className="mb-4 text-red-500" size={48} />
        <h2 className="text-2xl font-bold mb-2 text-gray-800">Access Denied</h2>
        <p className="text-lg text-gray-600">Only customers can place orders.</p>
      </div>
    );
  }

  const formFields = [
    { name: 'customerName', label: 'Name', type: 'text', required: true },
    { name: 'customerEmail', label: 'Email', type: 'email', required: true },
    { name: 'customerPhone', label: 'Phone Number', type: 'tel', required: true },
    { name: 'customerAddress', label: 'Address', type: 'textarea', required: true },
  ];

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="bg-gradient-to-br from-gray-100 to-gray-200 min-h-screen py-10 px-4 md:px-8">
        <div className="max-w-3xl mx-auto bg-white rounded-xl p-8 shadow-lg border border-gray-200">
          <h1 className="text-3xl font-bold mb-6 text-gray-800">Place Your Order</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-gray-700" htmlFor="service">
                Select Service
              </label>
              <select
                id="service"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white text-gray-700 focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                required
              >
                <option value="">-- Select a Service --</option>
                {services.map((service) => (
                  <option key={service._id} value={service._id}>
                    {service.name} - ${service.price.toFixed(2)}
                  </option>
                ))}
              </select>
            </div>

            {selectedService && (
              <div className="border rounded-lg p-4 bg-gray-50 border-gray-200">
                <h2 className="text-xl font-semibold text-gray-800">{selectedService.name}</h2>
                <p className="text-gray-600">{selectedService.description}</p>
                <p className="mt-2 font-semibold text-gray-700">Price: ${selectedService.price.toFixed(2)}</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold mb-1 text-gray-700" htmlFor="quantity">
                Quantity
              </label>
              <input
                id="quantity"
                name="quantity"
                type="number"
                min="1"
                value={formData.quantity}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white text-gray-700 focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1 text-gray-700" htmlFor="specialInstructions">
                Special Instructions (Optional)
              </label>
              <textarea
                id="specialInstructions"
                name="specialInstructions"
                value={formData.specialInstructions}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white text-gray-700 focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                rows={3}
              />
            </div>

            <h3 className="text-xl font-semibold mt-6 text-gray-800">Your Details</h3>

            {formFields.map(field => (
              <div key={field.name}>
                <label className="block text-sm font-semibold mb-1 text-gray-700" htmlFor={field.name}>
                  {field.label}
                </label>
                {field.type === 'textarea' ? (
                  <textarea
                    id={field.name}
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white text-gray-700 focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                    rows={2}
                    required={field.required}
                  />
                ) : (
                  <input
                    id={field.name}
                    name={field.name}
                    type={field.type}
                    value={formData[field.name]}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white text-gray-700 focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                    required={field.required}
                  />
                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? <Loader2 className="animate-spin h-5 w-5" /> : 'Place Order'}
              <ArrowRight />
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default OrderPage;
