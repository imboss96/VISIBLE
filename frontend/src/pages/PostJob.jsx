import React, { useState } from 'react';
import axios from 'axios';
import '../styles/post-job.css';

const PostJob = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'programming',
    budget: '',
    skillsRequired: '',
    tags: ''
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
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

      await axios.post(
        'http://localhost:5000/api/jobs',
        {
          ...formData,
          budget: parseFloat(formData.budget),
          skillsRequired: formData.skillsRequired.split(',').map(s => s.trim()).filter(s => s),
          tags: formData.tags.split(',').map(t => t.trim()).filter(t => t)
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess('Job posted successfully! 🎉');
      setTimeout(() => {
        window.location.href = '/find-jobs';
      }, 1500);
      
      setFormData({
        title: '',
        description: '',
        category: 'programming',
        budget: '',
        skillsRequired: '',
        tags: ''
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Error posting job');
      console.error('Error posting job:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="post-job">
      <h1>Post a New Job</h1>

      <form onSubmit={handleSubmit} className="job-form">
        <div className="form-group">
          <label>Job Title *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="E.g., Build a React Dashboard"
            required
          />
        </div>

        <div className="form-group">
          <label>Description *</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the job in detail..."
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
            <label>Budget ($) *</label>
            <input
              type="number"
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              placeholder="100"
              min="25"
              step="0.01"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Skills Required (comma separated)</label>
          <input
            type="text"
            name="skillsRequired"
            value={formData.skillsRequired}
            onChange={handleChange}
            placeholder="React, Node.js, MongoDB"
          />
        </div>

        <div className="form-group">
          <label>Tags (comma separated)</label>
          <input
            type="text"
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            placeholder="web development, fullstack"
          />
        </div>

        {error && <p className="error" style={{color: '#dc2626'}}>{error}</p>}
        {success && <p className="success" style={{color: '#16a34a'}}>{success}</p>}

        <button type="submit" disabled={loading} className="btn-submit">
          {loading ? 'Posting...' : 'Post Job'}
        </button>
      </form>
    </div>
  );
};

export default PostJob;
