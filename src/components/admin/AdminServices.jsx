import React, { useState, useEffect } from 'react';
import api from '../../utils/axiosInstance';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { toast } from 'react-toastify';

const AdminServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    imageUrl: ''
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await api.get('/services');
      const servicesData = response.data.services || response.data;
      console.log('Services data:', servicesData);
      setServices(servicesData);
      setLoading(false);
    } catch (err) {
      setError('Failed to load services');
      console.error('Error fetching services:', err);
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const formDataObj = new FormData();
    formDataObj.append('profilePicture', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formDataObj,
      });

      const data = await res.json();
      if (res.ok) {
        setFormData((prev) => ({ ...prev, imageUrl: data.imageUrl }));
        toast.success('Image uploaded successfully');
      } else {
        toast.error('Upload failed: ' + data.error);
      }
    } catch (err) {
      console.error('Upload error:', err);
      toast.error('Something went wrong uploading the image');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const price = parseFloat(formData.price);
    if (isNaN(price)) {
      toast.error('Price must be a valid number');
      return;
    }

    try {
      const payload = { ...formData, price };
      if (editingService) {
        await api.put(`/services/${editingService._id}`, payload);
        toast.success('Service updated successfully');
      } else {
        await api.post('/services', payload);
        toast.success('Service created successfully');
      }
      setShowForm(false);
      setEditingService(null);
      setFormData({ name: '', description: '', price: '', category: '', imageUrl: '' });
      fetchServices();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving service');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        await api.delete(`/services/${id}`);
        toast.success('Service deleted successfully');
        fetchServices();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Error deleting service');
      }
    }
  };

  if (loading) return <div>Loading services...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#1C1F43]">Services Management</h1>
        <button
          onClick={() => {
            setShowForm(true);
            setEditingService(null);
            setFormData({ name: '', description: '', price: '', category: '', imageUrl: '' });
          }}
          className="bg-[#1C1F43] text-white px-4 py-2 rounded-lg flex items-center hover:bg-[#151833]"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add New Service
        </button>
      </div>

      <div className="mb-6">
        <div className="relative">
          <input
            type="text"
            placeholder="Search services..."
            className="w-full p-3 pl-12 rounded-lg border border-gray-300 bg-gray-50 focus:ring-[#1C1F43] focus:border-[#1C1F43]"
          />
          <Search className="absolute left-4 top-3.5 text-gray-400" />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#1C1F43] uppercase tracking-wider">Service</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#1C1F43] uppercase tracking-wider">Price</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#1C1F43] uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#1C1F43] uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {services.map((service) => (
              <tr key={service._id}>
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    <img 
                      src={service.imageUrl} 
                      alt={service.name} 
                      className="h-10 w-10 rounded-full object-cover"
                      onError={(e) => {
                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjRTVFNUU1Ii8+CjxwYXRoIGQ9Ik0yMCAyMkMyMS4xMDQ2IDIyIDIyIDIxLjEwNDYgMjIgMjBDMjIgMTguODk1NCAyMS4xMDQ2IDE4IDIwIDE4QzE4Ljg5NTQgMTggMTggMTguODk1NCAxOCAyMEMxOCAyMS4xMDQ2IDE4Ljg5NTQgMjIgMjAgMjJaIiBmaWxsPSIjOUI5QjlCIi8+Cjwvc3ZnPgo=';
                        e.target.className = "h-10 w-10 rounded-full object-cover bg-gray-200";
                      }}
                    />
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{service.name}</div>
                      <div className="text-sm text-gray-500">{service.description}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">${service.price}</td>
                <td className="px-6 py-4 text-sm text-gray-700">{service.category}</td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => {
                      setEditingService(service);
                      setFormData({
                        name: service.name || '',
                        description: service.description || '',
                        price: service.price?.toString() || '',
                        category: service.category || '',
                        imageUrl: service.imageUrl || ''
                      });
                      setShowForm(true);
                    }}
                    className="text-[#1C1F43] hover:text-[#151833] mr-4"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(service._id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-[#f9f9f9] rounded-lg p-8 max-w-md w-full shadow-lg">
            <h2 className="text-2xl font-bold text-[#1C1F43] mb-6">
              {editingService ? 'Edit Service' : 'Add New Service'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#1C1F43]">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-[#1C1F43] focus:ring-[#1C1F43]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1C1F43]">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-[#1C1F43] focus:ring-[#1C1F43]"
                    rows="3"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1C1F43]">Price</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-[#1C1F43] focus:ring-[#1C1F43]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1C1F43]">Category</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-[#1C1F43] focus:ring-[#1C1F43]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1C1F43]">Upload Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-[#1C1F43] focus:ring-[#1C1F43]"
                    required={!formData.imageUrl}
                  />
                </div>

                {formData.imageUrl && (
                  <div className="mt-2">
                    <img 
                      src={formData.imageUrl} 
                      alt="Preview" 
                      className="h-32 rounded-md object-cover"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/128x128?text=No+Image';
                        e.target.className = "h-32 rounded-md object-cover bg-gray-200";
                      }}
                    />
                  </div>
                )}
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingService(null);
                    setFormData({ name: '', description: '', price: '', category: '', imageUrl: '' });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1C1F43] text-white rounded-md hover:bg-[#151833]"
                >
                  {editingService ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminServices;
