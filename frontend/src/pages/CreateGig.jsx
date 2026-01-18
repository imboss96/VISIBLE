import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/create-gig.css';

const CreateGig = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'programming',
    price: '',
    deliveryTime: 1,
    tags: ''
  });

  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [isSeller, setIsSeller] = useState(false);

  useEffect(() => {
    const checkSeller = async () => {
      try {
        const userId = localStorage.getItem('userId');
        if (!userId) {
          window.location.href = '/signin';
          return;
        }
        const res = await axios.get(`http://localhost:5000/api/auth/seller-status/${userId}`);
        setIsSeller(res.data.isSeller);
      } catch (err) {
        console.error('Error checking seller status:', err);
      }
    };
    checkSeller();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/signin';
        return;
      }

      // Upload image to Cloudinary if provided
      let imageUrl = '/placeholder-logo.jpg';
      if (image) {
        const formDataImage = new FormData();
        formDataImage.append('file', image);
        formDataImage.append('upload_preset', 'visible_uploads');

        try {
          const imageRes = await axios.post(
            `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
            formDataImage
          );
          imageUrl = imageRes.data.secure_url;
        } catch (imgErr) {
          console.warn('Image upload failed, using default:', imgErr);
        }
      }

      // Create gig
      const res = await axios.post(
        'http://localhost:5000/api/gigs',
        {
          ...formData,
          price: parseFloat(formData.price),
          deliveryTime: parseInt(formData.deliveryTime),
          tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
          image: imageUrl
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess('Gig created successfully! 🎉');
      setTimeout(() => {
        window.location.href = '/profile';
      }, 1500);
      
      setFormData({
        title: '',
        description: '',
        category: 'programming',
        price: '',
        deliveryTime: 1,
        tags: ''
      });
      setImage(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating gig');
      console.error('Error creating gig:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isSeller && isSeller !== false) {
    return <div>Loading...</div>;
  }

  if (!isSeller) {
    return (
      <div className="create-gig">
        <h1>Create a Gig</h1>
        <div style={{padding: '2rem', background: '#f0f4f8', borderRadius: '8px', textAlign: 'center'}}>
          <p>Only sellers can create gigs.</p>
          <button onClick={() => window.location.href = '/profile'} className="btn-submit">
            Go to Profile & Become a Seller
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="create-gig">
      <h1>Create a New Gig</h1>

      <form onSubmit={handleSubmit} className="gig-form">
        <div className="form-group">
          <label>Title *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="E.g., I will design a professional logo"
            required
          />
        </div>

        <div className="form-group">
          <label>Description *</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your service in detail..."
            rows="6"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="programming">Programming & Tech</option>
              <option value="design">Graphics & Design</option>
              <option value="writing">Writing & Translation</option>
              <option value="marketing">Digital Marketing</option>
              <option value="video">Video & Animation</option>
              <option value="music">Music & Audio</option>
              <option value="business">Business</option>
              <option value="consulting">Consulting</option>
            </select>
          </div>

          <div className="form-group">
            <label>Price ($) *</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="25"
              min="5"
              step="0.01"
              required
            />
          </div>

          <div className="form-group">
            <label>Delivery Time (days) *</label>
            <input
              type="number"
              name="deliveryTime"
              value={formData.deliveryTime}
              onChange={handleChange}
              min="1"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Cover Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />
        </div>

        <div className="form-group">
          <label>Tags (comma-separated)</label>
          <input
            type="text"
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            placeholder="E.g., logo, branding, design"
          />
        </div>

        {error && <p className="error" style={{color: '#dc2626'}}>{error}</p>}
        {success && <p className="success" style={{color: '#16a34a'}}>{success}</p>}

        <button type="submit" disabled={loading} className="btn-submit">
          {loading ? 'Creating...' : 'Create Gig'}
        </button>
      </form>
    </div>
  );
};

export default CreateGig;
