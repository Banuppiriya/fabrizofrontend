import React, { useState, useEffect, useRef } from 'react';
import api from '../utils/axiosInstance';
import { Edit, Save, X, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const theme = {
  colors: {
    primary: '#B26942',
    secondary: '#F2E1C1',
    background: '#F8F8F8',
    text: '#1C1F43',
    textSecondary: '#3B3F4C',
    border: '#D1D5DB',
  },
  fonts: {
    heading: 'Playfair Display, serif',
    body: 'Montserrat, sans-serif',
  },
  borderRadius: '0.5rem',
};

const Profile = () => {
  const { user, loading: authLoading, error: authError, refetchUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ username: '', email: '', profilePicture: '' });
  const [originalFormData, setOriginalFormData] = useState({ username: '', email: '', profilePicture: '' });
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      const initialData = {
        username: user.username || '',
        email: user.email || '',
        profilePicture: user.profilePicture || ''
      };
      setFormData(initialData);
      setOriginalFormData(initialData);
      if (user.profilePicture) {
        setFilePreviewUrl(user.profilePicture);
      }
    }
  }, [user]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setFilePreviewUrl(URL.createObjectURL(file));
      setError('');
    } else {
      setSelectedFile(null);
      setFilePreviewUrl(formData.profilePicture || null);
    }
  };

  const handleEditToggle = () => {
    if (isEditing) {
      setFormData(originalFormData);
      setFilePreviewUrl(originalFormData.profilePicture || null);
      setSelectedFile(null);
      setError('');
    }
    setIsEditing(!isEditing);
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    let uploadedImageUrl = formData.profilePicture;

    try {
      if (selectedFile) {
        const uploadFormData = new FormData();
        uploadFormData.append('profilePicture', selectedFile);
        const uploadRes = await api.post('/upload/profile-picture', uploadFormData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        uploadedImageUrl = uploadRes.data.imageUrl;
      }

      await api.put('/user/profile', {
        username: formData.username,
        email: formData.email,
        profilePicture: uploadedImageUrl,
      });

      if (refetchUser) {
        await refetchUser(); // refresh user context if available
      }

      const updatedOriginalData = {
        username: formData.username,
        email: formData.email,
        profilePicture: uploadedImageUrl,
      };

      setOriginalFormData(updatedOriginalData);
      setFormData(updatedOriginalData);
      setFilePreviewUrl(uploadedImageUrl);
      setSelectedFile(null);
      setIsEditing(false);

      alert('Profile updated successfully!');
    } catch (err) {
      console.error("Error updating profile:", err);
      const errorMessage = err.response?.data?.message || 'Failed to update profile. Please try again.';
      setError(errorMessage);
      alert('Failed to update profile: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="text-center py-20 text-gray-700 font-semibold text-lg min-h-screen flex items-center justify-center"
        style={{ backgroundColor: theme.colors.background }}>
        Loading profile...
      </div>
    );
  }

  if (authError && !isEditing) {
    return (
      <div className="text-center py-10 text-red-600 font-bold text-lg bg-red-50 rounded-lg mx-auto max-w-md p-4 border border-red-200 mt-10 shadow-md"
        style={{ backgroundColor: theme.colors.background }}>
        {authError}
      </div>
    );
  }

  if (!user)
    return (
      <div className="text-center py-10 text-gray-500 text-lg min-h-screen flex items-center justify-center"
        style={{ backgroundColor: theme.colors.background }}>
        No profile data available.
      </div>
    );

  return (
    <div className="min-h-screen py-4 px-2 flex items-center justify-center"
      style={{ backgroundColor: theme.colors.background, fontFamily: theme.fonts.body }}>
      <div className="max-w-2xl w-full mx-auto shadow-xl rounded-xl p-4 transition-all duration-300"
        style={{
          background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.secondary} 100%)`,
          borderRadius: theme.borderRadius,
        }}>
        <div className="flex flex-col sm:flex-row items-center justify-between mb-3 gap-2 sm:gap-0">
          <div className="flex items-center gap-2 flex-col sm:flex-row text-center sm:text-left">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold flex-shrink-0 relative overflow-hidden group border-4"
              style={{ backgroundColor: theme.colors.secondary, color: theme.colors.primary, borderColor: theme.colors.primary, fontFamily: theme.fonts.heading }}
            >
              {filePreviewUrl ? (
                <img
                  src={filePreviewUrl}
                  alt="Profile"
                  className="w-full h-full object-cover"
                  style={{ borderRadius: '50%' }}
                />
              ) : (
                user?.username?.[0]?.toUpperCase() || 'U'
              )}
              {isEditing && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current.click()}
                  className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity rounded-full text-sm"
                  title="Upload New Picture"
                  style={{ fontFamily: theme.fonts.body }}
                >
                  <Upload size={24} />
                </button>
              )}
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-0.5" style={{ color: theme.colors.text, fontFamily: theme.fonts.heading }}>User Profile</h2>
              <p className="text-xs" style={{ color: theme.colors.textSecondary, fontFamily: theme.fonts.body }}>Manage your account details</p>
            </div>
          </div>
          <button
            onClick={handleEditToggle}
            className="p-2 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2"
            style={{ backgroundColor: isEditing ? '#F8D7DA' : theme.colors.secondary, color: isEditing ? '#B26942' : theme.colors.text, border: `2px solid ${theme.colors.primary}` }}
            title={isEditing ? 'Cancel Edit' : 'Edit Profile'}
          >
            {isEditing ? <X size={24} className="text-red-500" /> : <Edit size={24} className="text-gray-500 hover:text-gray-700" />}
          </button>
        </div>

        <hr className="mb-3 border-[#B26942]" />

        {isEditing ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && (
              <p className="bg-red-100 text-red-700 p-3 rounded-lg mb-4 text-center border border-red-200 shadow-sm" style={{ fontFamily: theme.fonts.body }}>
                {error}
              </p>
            )}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />

            <div>
              <label htmlFor="username" className="block text-xs font-medium mb-0.5" style={{ color: theme.colors.textSecondary, fontFamily: theme.fonts.body }}>Username</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="mt-0.5 block w-full rounded-lg border px-3 py-1 text-xs focus:ring-2 focus:ring-opacity-50 transition-all duration-200"
                style={{ borderRadius: theme.borderRadius, borderColor: theme.colors.primary, fontFamily: theme.fonts.body, color: theme.colors.text }}
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-xs font-medium mb-0.5" style={{ color: theme.colors.textSecondary, fontFamily: theme.fonts.body }}>Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="mt-0.5 block w-full rounded-lg border px-3 py-1 text-xs focus:ring-2 focus:ring-opacity-50 transition-all duration-200"
                style={{ borderRadius: theme.borderRadius, borderColor: theme.colors.primary, fontFamily: theme.fonts.body, color: theme.colors.text }}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleEditToggle}
                className="px-3 py-1.5 text-xs rounded-md font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 shadow-sm"
                style={{ backgroundColor: theme.colors.secondary, color: theme.colors.text, border: `1px solid ${theme.colors.primary}`, fontFamily: theme.fonts.body }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-3 py-1.5 text-white text-xs rounded-md font-medium flex items-center gap-1 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 shadow-md"
                style={{ backgroundColor: theme.colors.primary, fontFamily: theme.fonts.body }}
              >
                <Save size={16} /> {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-2 text-xs" style={{ color: theme.colors.text, fontFamily: theme.fonts.body }}>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-1 px-2 rounded-lg shadow-sm" style={{ backgroundColor: theme.colors.secondary, border: `1px solid ${theme.colors.primary}` }}>
              <span className="font-semibold" style={{ color: theme.colors.textSecondary }}>Username:</span>
              <span className="mt-0.5 sm:mt-0 font-medium">{user.username}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-1 px-2 rounded-lg shadow-sm" style={{ backgroundColor: theme.colors.secondary, border: `1px solid ${theme.colors.primary}` }}>
              <span className="font-semibold" style={{ color: theme.colors.textSecondary }}>Email:</span>
              <span className="mt-0.5 sm:mt-0 font-medium">{user.email}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-1 px-2 rounded-lg shadow-sm" style={{ backgroundColor: theme.colors.secondary, border: `1px solid ${theme.colors.primary}` }}>
              <span className="font-semibold" style={{ color: theme.colors.textSecondary }}>Role:</span>
              <span className="mt-0.5 sm:mt-0 font-medium capitalize">{user.role}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
