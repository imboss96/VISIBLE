import React, { useState } from 'react';
import axios from 'axios';
import '../styles/profile.css';

const AccountPassword = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirm) { setMessage('New passwords do not match'); return; }
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/users/change-password', { currentPassword, newPassword });
      setMessage(res.data.message || 'Password changed');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error changing password');
    } finally { setLoading(false); }
  };

  return (
    <div className="profile-container">
      <h2>Change Password</h2>
      <div className="profile-content">
        <form onSubmit={handleSubmit} style={{maxWidth:520}}>
          <input type="password" placeholder="Current password" value={currentPassword} onChange={(e)=>setCurrentPassword(e.target.value)} required />
          <input type="password" placeholder="New password" value={newPassword} onChange={(e)=>setNewPassword(e.target.value)} required />
          <input type="password" placeholder="Confirm new password" value={confirm} onChange={(e)=>setConfirm(e.target.value)} required />
          <div style={{marginTop:12}}>
            <button className="btn-primary" type="submit" disabled={loading}>{loading ? 'Saving...' : 'Change Password'}</button>
          </div>
          {message && <p style={{marginTop:12}}>{message}</p>}
        </form>
      </div>
    </div>
  );
};

export default AccountPassword;
