import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/profile.css';

const SellerDashboard = () => {
  const [user, setUser] = useState(null);
  const [gigs, setGigs] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [editMode, setEditMode] = useState(false);
  const [editFormData, setEditFormData] = useState({});

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');

      if (!token || !userId) {
        window.location.href = '/signin';
        return;
      }

      const [userRes, gigsRes, statsRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/users/profile/${userId}`),
        axios.get(`http://localhost:5000/api/gigs/user/${userId}`),
        axios.get(`http://localhost:5000/api/users/stats/${userId}`)
      ]);

      setUser(userRes.data);
      setGigs(gigsRes.data);
      setStats(statsRes.data);
      setEditFormData(userRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        'http://localhost:5000/api/users/update',
        {
          firstName: editFormData.firstName,
          lastName: editFormData.lastName,
          bio: editFormData.bio,
          avatar: editFormData.avatar
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setUser(editFormData);
      setEditMode(false);
      alert('Profile updated successfully!');
    } catch (err) {
      console.error('Error updating profile:', err);
      alert('Failed to update profile');
    }
  };

  const handleBecomeSeller = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/api/auth/become-seller', { token });
      setUser(res.data.user);
      alert('You are now a seller! You can create gigs.');
    } catch (err) {
      console.error('Error:', err);
    }
  };

  const handleDeleteGig = async (gigId) => {
    if (!window.confirm('Are you sure you want to delete this gig?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/gigs/${gigId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setGigs(gigs.filter(g => g._id !== gigId));
      alert('Gig deleted successfully');
    } catch (err) {
      console.error('Error deleting gig:', err);
      alert('Failed to delete gig');
    }
  };

  if (loading) return <div className="profile">Loading...</div>;

  if (!user) return <div className="profile">Error loading profile</div>;

  const isSeller = user.role === 'seller';

  return (
    <div className="profile">
      <div className="profile-header">
        <div className="profile-info">
          <img 
            src={user.avatar || '/placeholder-logo.jpg'} 
            alt={user.username}
            className="profile-avatar"
          />
          <div className="profile-details">
            <h1>{user.firstName} {user.lastName} (@{user.username})</h1>
            <p className="profile-bio">{user.bio || 'No bio yet'}</p>
            <div className="profile-stats">
              {isSeller && (
                <>
                  <div className="stat">
                    <span className="stat-value">{stats.totalGigs || 0}</span>
                    <span className="stat-label">Gigs</span>
                  </div>
                  <div className="stat">
                    <span className="stat-value">{stats.totalOrders || 0}</span>
                    <span className="stat-label">Orders</span>
                  </div>
                  <div className="stat">
                    <span className="stat-value">{stats.avgRating || '0.0'}</span>
                    <span className="stat-label">Rating</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="profile-actions">
          {!isSeller ? (
            <button onClick={handleBecomeSeller} className="btn-primary">
              Become a Seller
            </button>
          ) : (
            <button onClick={() => window.location.href = '/create-gig'} className="btn-primary">
              Create New Gig
            </button>
          )}
          <button onClick={() => setEditMode(true)} className="btn-secondary">
            Edit Profile
          </button>
        </div>
      </div>

      {editMode && (
        <div className="edit-panel">
          <h2>Edit Profile</h2>
          <div className="form-group">
            <label>First Name</label>
            <input
              type="text"
              name="firstName"
              value={editFormData.firstName || ''}
              onChange={handleEditChange}
              placeholder="First name"
            />
          </div>
          <div className="form-group">
            <label>Last Name</label>
            <input
              type="text"
              name="lastName"
              value={editFormData.lastName || ''}
              onChange={handleEditChange}
              placeholder="Last name"
            />
          </div>
          <div className="form-group">
            <label>Bio</label>
            <textarea
              name="bio"
              value={editFormData.bio || ''}
              onChange={handleEditChange}
              placeholder="Tell us about yourself"
              rows="4"
            />
          </div>
          <div className="form-actions">
            <button onClick={handleSaveProfile} className="btn-primary">Save</button>
            <button onClick={() => setEditMode(false)} className="btn-secondary">Cancel</button>
          </div>
        </div>
      )}

      {isSeller && (
        <div className="profile-content">
          <div className="tabs">
            <button 
              className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button 
              className={`tab ${activeTab === 'gigs' ? 'active' : ''}`}
              onClick={() => setActiveTab('gigs')}
            >
              My Gigs ({gigs.length})
            </button>
          </div>

          {activeTab === 'overview' && (
            <div className="tab-content">
              <h2>Dashboard</h2>
              <div className="dashboard-grid">
                <div className="card">
                  <h3>Total Earnings</h3>
                  <p className="big-number">${stats.totalEarnings || '0.00'}</p>
                </div>
                <div className="card">
                  <h3>Completed Orders</h3>
                  <p className="big-number">{stats.totalOrders || 0}</p>
                </div>
                <div className="card">
                  <h3>Active Gigs</h3>
                  <p className="big-number">{stats.totalGigs || 0}</p>
                </div>
                <div className="card">
                  <h3>Avg Rating</h3>
                  <p className="big-number">{stats.avgRating || '0.0'} ⭐</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'gigs' && (
            <div className="tab-content">
              <h2>My Gigs</h2>
              {gigs.length === 0 ? (
                <div style={{padding: '2rem', textAlign: 'center'}}>
                  <p>You haven't created any gigs yet.</p>
                  <button onClick={() => window.location.href = '/create-gig'} className="btn-primary">
                    Create Your First Gig
                  </button>
                </div>
              ) : (
                <div className="gigs-list">
                  {gigs.map(gig => (
                    <div key={gig._id} className="gig-item">
                      <img src={gig.image || '/placeholder-logo.jpg'} alt={gig.title} />
                      <div className="gig-info">
                        <h3>{gig.title}</h3>
                        <p className="gig-category">{gig.category}</p>
                        <p className="gig-price">${gig.price}</p>
                        <p className="gig-rating">⭐ {gig.rating || '0.0'} ({gig.reviews || 0} reviews)</p>
                      </div>
                      <div className="gig-actions">
                        <button onClick={() => window.location.href = `/gig/${gig._id}`} className="btn-secondary">
                          View
                        </button>
                        <button onClick={() => handleDeleteGig(gig._id)} className="btn-danger">
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SellerDashboard;
