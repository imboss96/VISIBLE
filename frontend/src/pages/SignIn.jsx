import React, { useState } from 'react';
import axios from 'axios';
import '../styles/auth.css';
import { signInWithGooglePopup } from '../firebase';

const SignIn = ({ onSuccess, switchTo }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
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

    try {
      const res = await axios.post('http://localhost:5000/api/auth/signin', formData);
      
      // Store token and user info
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userId', res.data.user.id);
      
      if (typeof onSuccess === 'function') onSuccess(res.data.user);
      else {
        // fallback behavior: navigate to home
        window.location.href = '/';
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    setError('');
    try {
      const { idToken, user } = await signInWithGooglePopup();
      // send idToken to backend to create/find user and get our JWT
      const res = await axios.post('http://localhost:5000/api/auth/google', { idToken });
      if (typeof onSuccess === 'function') onSuccess(res.data.user);
      else window.location.href = '/';
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Welcome to Visible</h1>
        <p>Sign in to your account</p>
        
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          
          {error && <p className="error">{error}</p>}
          
          <button type="submit" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
        <div style={{textAlign:'center', marginTop:12}}>
          <button type="button" onClick={handleGoogle} className="google-btn">
            <span className="google-icon" aria-hidden>
              <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
                <path fill="#EA4335" d="M9 7.2v3.6h4.3c-.2 1.2-1 3-4.3 3-2.6 0-4.7-2.1-4.7-4.7S6.4 4.9 9 4.9c1.5 0 2.4.6 3 1.1l2-1.9C13.9 2.9 11.7 2 9 2 5.1 2 2 5.1 2 9s3.1 7 7 7c4 0 6.6-2.8 6.6-6.8 0-.5 0-.8-.1-1.1H9z"/>
              </svg>
            </span>
            <span className="google-text">Sign in with Google</span>
          </button>
        </div>
        <p className="signup-link">
          Don't have an account? <button type="button" className="link-like" onClick={() => switchTo && switchTo('signup')}>Sign Up</button>
        </p>
      </div>
    </div>
  );
};

export default SignIn;
