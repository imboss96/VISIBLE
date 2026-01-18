import React, { useState } from 'react';
import axios from 'axios';
import '../styles/auth.css';
import { signInWithGooglePopup } from '../firebase';

const SignUp = ({ onSuccess, switchTo }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user'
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

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post('http://localhost:5000/api/auth/signup', {
        username: formData.username,
        email: formData.email,
        password: formData.password
      });

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userId', res.data.user.id);
      
      // If selecting seller role, update it
      if (formData.role === 'seller') {
        await axios.post('http://localhost:5000/api/auth/become-seller', {
          token: res.data.token
        });
      }

      if (typeof onSuccess === 'function') onSuccess(res.data.user);
      else window.location.href = '/';
    } catch (err) {
      setError(err.response?.data?.message || 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    setError('');
    try {
      const { idToken, user } = await signInWithGooglePopup();
      const res = await axios.post('http://localhost:5000/api/auth/google', { idToken });
      
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userId', res.data.user.id);
      
      if (typeof onSuccess === 'function') onSuccess(res.data.user);
      else window.location.href = '/';
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Google sign-up failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Join Visible</h1>
        <p>Create your account</p>
        
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            required
          />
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
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />
          
          <div style={{marginTop: 12}}>
            <label style={{display: 'block', marginBottom: 8, fontSize: '0.9rem', color: '#666'}}>I want to:</label>
            <div style={{display: 'flex', gap: 12}}>
              <label style={{display: 'flex', alignItems: 'center', gap: 6}}>
                <input
                  type="radio"
                  name="role"
                  value="user"
                  checked={formData.role === 'user'}
                  onChange={handleChange}
                />
                Buy Services
              </label>
              <label style={{display: 'flex', alignItems: 'center', gap: 6}}>
                <input
                  type="radio"
                  name="role"
                  value="seller"
                  checked={formData.role === 'seller'}
                  onChange={handleChange}
                />
                Sell Services
              </label>
            </div>
          </div>
          
          {error && <p className="error">{error}</p>}
          
          <button type="submit" disabled={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
        <div style={{textAlign:'center', marginTop:12}}>
          <button type="button" onClick={handleGoogle} className="google-btn">
            <span className="google-icon" aria-hidden>
              <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
                <path fill="#EA4335" d="M9 7.2v3.6h4.3c-.2 1.2-1 3-4.3 3-2.6 0-4.7-2.1-4.7-4.7S6.4 4.9 9 4.9c1.5 0 2.4.6 3 1.1l2-1.9C13.9 2.9 11.7 2 9 2 5.1 2 2 5.1 2 9s3.1 7 7 7c4 0 6.6-2.8 6.6-6.8 0-.5 0-.8-.1-1.1H9z"/>
              </svg>
            </span>
            <span className="google-text">Sign up with Google</span>
          </button>
        </div>
        <p className="signup-link">
          Already have an account? <button type="button" className="link-like" onClick={() => switchTo && switchTo('signin')}>Sign In</button>
        </p>
      </div>
    </div>
  );
};

export default SignUp;
    setLoading(true);
    setError('');
    try {
      const { idToken, user } = await signInWithGooglePopup();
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
        <h1>Join Visible</h1>
        <p>Start your freelance journey</p>
        
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            required
          />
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
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />
          
          {error && <p className="error">{error}</p>}
          
          <button type="submit" disabled={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
        <div style={{textAlign:'center', marginTop:12}}>
          <button type="button" onClick={handleGoogle} className="google-btn">
            <span className="google-icon" aria-hidden>
              <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
                <path fill="#EA4335" d="M9 7.2v3.6h4.3c-.2 1.2-1 3-4.3 3-2.6 0-4.7-2.1-4.7-4.7S6.4 4.9 9 4.9c1.5 0 2.4.6 3 1.1l2-1.9C13.9 2.9 11.7 2 9 2 5.1 2 2 5.1 2 9s3.1 7 7 7c4 0 6.6-2.8 6.6-6.8 0-.5 0-.8-.1-1.1H9z"/>
              </svg>
            </span>
            <span className="google-text">Sign up with Google</span>
          </button>
        </div>
        <p className="login-link">
          Already have an account? <button type="button" className="link-like" onClick={() => switchTo && switchTo('signin')}>Sign In</button>
        </p>
      </div>
    </div>
  );
};

export default SignUp;
