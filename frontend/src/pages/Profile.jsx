import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import axios from 'axios';
import { auth, db } from '../firebase';
import '../styles/profile.css';

const Profile = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [myJobs, setMyJobs] = useState([]);
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If a profile id is provided via route, try to load that user's profile from Firestore first
    // Otherwise fall back to the currently signed-in Firebase user -> Firestore profile
    const load = async () => {
      setLoading(true);
      try {
        if (id) {
          // try Firestore lookup by UID
          const docRef = doc(db, 'users', id);
          const snap = await getDoc(docRef);
          if (snap.exists()) {
            setUser({ uid: id, ...snap.data() });
            setLoading(false);
            return;
          }
          // if not in Firestore, try backend by id
          const res = await axios.get(`http://localhost:5000/api/users/${id}`);
          setUser(res.data);
          setLoading(false);
          return;
        }

        // no id provided; use currently authenticated user
        const un = onAuthStateChanged(auth, async (fbUser) => {
          if (!fbUser) {
            setUser(null);
            setLoading(false);
            return;
          }
          try {
            const docRef = doc(db, 'users', fbUser.uid);
            const snap = await getDoc(docRef);
            if (snap.exists()) setUser({ uid: fbUser.uid, ...snap.data() });
            else setUser({ uid: fbUser.uid, email: fbUser.email, displayName: fbUser.displayName });
          } catch (err) {
            console.error('Error loading profile from Firestore', err);
            setUser({ uid: fbUser.uid, email: fbUser.email, displayName: fbUser.displayName });
          } finally {
            setLoading(false);
          }
        });

        return () => un();
      } catch (err) {
        console.error('Error fetching profile:', err);
        setLoading(false);
      }
    };

    load();
  }, [id]);

  // load gigs and jobs for this profile (use backend and filter by seller/poster)
  useEffect(() => {
    const fetchLists = async () => {
      try {
        const [gigsRes, jobsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/gigs'),
          axios.get('http://localhost:5000/api/jobs')
        ]);

        const allGigs = Array.isArray(gigsRes.data) ? gigsRes.data : [];
        const allJobs = Array.isArray(jobsRes.data) ? jobsRes.data : [];

        const uid = user?.uid || user?._id || id;
        if (uid) {
          setMyJobs(allGigs.filter(g => (g.seller && (g.seller._id === uid || g.seller === uid))));
          setAppliedJobs(allJobs.filter(j => (j.poster && (j.poster._id === uid || j.poster === uid))));
        }
      } catch (err) {
        console.warn('Error loading gigs/jobs for profile page', err.message || err);
      }
    };

    if (user) fetchLists();
  }, [user, id]);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-info">
          <img src={user?.avatar || '/default-avatar.png'} alt="Avatar" className="avatar" />
          <div>
            <h1>{user?.firstName || user?.displayName || ''} {user?.lastName || ''}</h1>
            <p>@{user?.username || user?.email || ''}</p>
            <p className="role-badge">{user?.role || ''}</p>
          </div>
        </div>
      </div>

      <div className="profile-stats">
        <div className="stat">
          <h3>{user?.rating ?? '-'}</h3>
          <p>Rating</p>
        </div>
        <div className="stat">
          <h3>{user?.totalReviews ?? '-'}</h3>
          <p>Reviews</p>
        </div>
        <div className="stat">
          <h3>{typeof user?.earnings === 'number' ? `$${user.earnings}` : '-'}</h3>
          <p>Earnings</p>
        </div>
      </div>

      <div className="profile-tabs">
        <button
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`tab ${activeTab === 'jobs' ? 'active' : ''}`}
          onClick={() => setActiveTab('jobs')}
        >
          My Jobs
        </button>
        <button
          className={`tab ${activeTab === 'applied' ? 'active' : ''}`}
          onClick={() => setActiveTab('applied')}
        >
          Applied Jobs
        </button>
        <button
          className={`tab ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          Settings
        </button>

        {['admin', 'moderator', 'super_admin'].includes(user?.role) && (
          <button
            className={`tab ${activeTab === 'moderation' ? 'active' : ''}`}
            onClick={() => setActiveTab('moderation')}
          >
            Moderation
          </button>
        )}
      </div>

      <div className="profile-content">
        {activeTab === 'overview' && (
          <div className="overview">
            <h2>About</h2>
            <p>{user?.bio || 'No bio added yet'}</p>
          </div>
        )}

        {activeTab === 'jobs' && (
          <div className="jobs-section">
            <h2>My Services</h2>
            {myJobs.length === 0 ? (
              <p>No services listed yet.</p>
            ) : (
              <div className="gigs-grid">
                {myJobs.map(g => (
                  <div className="gig-card" key={g._id || g.id}>
                    <div className="gig-image" style={{backgroundImage:`url(${g.image || g.images?.[0] || '/placeholder-web.svg'})`}} />
                    <div className="gig-body">
                      <h4 className="gig-title">{g.title}</h4>
                      <p className="gig-meta">{g.category} • {g.deliveryTime}d delivery</p>
                      <div className="gig-footer">
                        <strong>${g.price}</strong>
                        <span className="muted">{g.rating || 0} ★ · {g.reviews || 0} reviews</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'applied' && (
          <div className="applied-section">
            <h2>Jobs / Posted</h2>
            {appliedJobs.length === 0 ? (
              <p>No jobs found.</p>
            ) : (
              <ul>
                {appliedJobs.map(j => (
                  <li key={j._id || j.id} style={{marginBottom:10}}>
                    <Link to={`/jobs/${j._id || j.id}`}>{j.title}</Link>
                    <div className="muted">{j.category} • Budget ${j.budget}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="settings-section">
            <h2>Account Settings</h2>
            <Link to="/account/password"><button className="btn-secondary">Change Password</button></Link>
            <Link to="/account/payments"><button className="btn-secondary" style={{marginLeft:8}}>Payments</button></Link>
            <div style={{marginTop:12}}>
              <button className="btn-danger" onClick={() => { window.location.href = '/'; }}>Logout</button>
            </div>
          </div>
        )}

        {['admin', 'moderator', 'super_admin'].includes(user?.role) && activeTab === 'moderation' && (
          <div className="moderation-section">
            <h2>Moderation Dashboard</h2>
            <p>Manage flagged listings and users</p>
            {/* Moderation panel here */}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
