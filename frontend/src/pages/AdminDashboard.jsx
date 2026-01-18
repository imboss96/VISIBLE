import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/admin.css';

const AdminDashboard = () => {
  const [flaggedGigs, setFlaggedGigs] = useState([]);
  const [flaggedJobs, setFlaggedJobs] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('gigs');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFlaggedContent();
  }, []);

  const fetchFlaggedContent = async () => {
    try {
      const token = localStorage.getItem('token');
      const [gigsRes, jobsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/admin/flagged-gigs', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/admin/flagged-jobs', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      // also fetch users for admin management
      let usersRes = { data: [] };
      try {
        usersRes = await axios.get('http://localhost:5000/api/admin/users', { headers: { Authorization: `Bearer ${token}` } });
      } catch (e) {
        // ignore if not permitted
        console.warn('Could not fetch users list:', e?.response?.status || e.message);
      }

      setFlaggedGigs(gigsRes.data);
      setFlaggedJobs(jobsRes.data);
      setUsers(usersRes.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching flagged content:', err);
      setLoading(false);
    }
  };

  const handleApproveGig = async (gigId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/admin/approve-gig/${gigId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setFlaggedGigs(flaggedGigs.filter(g => g._id !== gigId));
    } catch (err) {
      console.error('Error approving gig:', err);
    }
  };

  const handleUnlistGig = async (gigId, reason) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/admin/unlist-gig/${gigId}`,
        { reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setFlaggedGigs(flaggedGigs.filter(g => g._id !== gigId));
    } catch (err) {
      console.error('Error unlisting gig:', err);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="admin-dashboard">
      <h1>Moderation Dashboard</h1>

      <div className="admin-tabs">
        <button
          className={`tab ${activeTab === 'gigs' ? 'active' : ''}`}
          onClick={() => setActiveTab('gigs')}
        >
          Flagged Gigs ({flaggedGigs.length})
        </button>
        <button
          className={`tab ${activeTab === 'jobs' ? 'active' : ''}`}
          onClick={() => setActiveTab('jobs')}
        >
          Flagged Jobs ({flaggedJobs.length})
        </button>
        <button
          className={`tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Users ({users.length})
        </button>
      </div>

      {activeTab === 'gigs' && (
        <div className="flagged-list">
          {flaggedGigs.map(gig => (
            <div key={gig._id} className="flagged-item">
              <h3>{gig.title}</h3>
              <p>{gig.description}</p>
              <p className="reason">Reason: {gig.flagReason}</p>
              <p className="seller">By: {gig.seller?.username}</p>
              <div className="actions">
                <button
                  className="btn-approve"
                  onClick={() => handleApproveGig(gig._id)}
                >
                  Approve
                </button>
                <button
                  className="btn-reject"
                  onClick={() => handleUnlistGig(gig._id, 'Violates terms of service')}
                >
                  Unlist
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'jobs' && (
        <div className="flagged-list">
          {flaggedJobs.map(job => (
            <div key={job._id} className="flagged-item">
              <h3>{job.title}</h3>
              <p>{job.description}</p>
              <p className="reason">Reason: {job.flagReason}</p>
              <p className="poster">By: {job.poster?.username}</p>
              <div className="actions">
                <button className="btn-approve">Approve</button>
                <button className="btn-reject">Unlist</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="users-list">
          {users.length === 0 ? (
            <p>No users available or permission denied.</p>
          ) : (
            users.map(u => (
              <div key={u._id} className="user-item">
                <div className="user-meta">
                  <strong>{u.username || u.email}</strong>
                  <div className="muted">{u.email}</div>
                </div>
                <div className="user-controls">
                  <select defaultValue={u.role} onChange={async (e) => {
                    const newRole = e.target.value;
                    try {
                      const token = localStorage.getItem('token');
                      const res = await axios.put(`http://localhost:5000/api/admin/user/${u._id}/role`, { role: newRole }, { headers: { Authorization: `Bearer ${token}` } });
                      // optimistic update
                      setUsers(users.map(x => x._id === u._id ? res.data.user : x));
                    } catch (err) {
                      console.error('Error updating role:', err);
                      alert('Failed to update role. See console for details.');
                    }
                  }}>
                    <option value="user">user</option>
                    <option value="seller">seller</option>
                    <option value="moderator">moderator</option>
                    <option value="admin">admin</option>
                  </select>

                  <button className="btn-danger" onClick={async () => {
                    if (!confirm(`Delete user ${u.username || u.email}? This is irreversible.`)) return;
                    try {
                      const token = localStorage.getItem('token');
                      await axios.delete(`http://localhost:5000/api/admin/user/${u._id}`, { headers: { Authorization: `Bearer ${token}` } });
                      setUsers(users.filter(x => x._id !== u._id));
                    } catch (err) {
                      console.error('Error deleting user:', err);
                      alert('Failed to delete user. See console for details.');
                    }
                  }}>Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
