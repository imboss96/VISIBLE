import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { signInWithGooglePopup } from '../firebase';
import '../styles/navbar.css';

const Navbar = ({ user, onLogout, onAuth }) => {
  const [compact, setCompact] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signin');
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(false);
  const [authError, setAuthError] = useState('');
  const [signinForm, setSigninForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [messagesOpen, setMessagesOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const rootRef = useRef(null);
  const location = useLocation();

  // Paths where the global search should be hidden
  const HIDE_SEARCH_PREFIXES = ['/account', '/messages', '/tasks', '/admin-dashboard', '/signin', '/signup'];
  const hideSearch = HIDE_SEARCH_PREFIXES.some(p => location.pathname.startsWith(p));
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrolled = window.scrollY > 60;
      setCompact(scrolled);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close auth modal on Escape key
  useEffect(() => {
    if (!authModalOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setAuthModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [authModalOpen]);

  return (
    <nav ref={rootRef} className={`navbar ${compact ? 'compact' : ''}`}>
      <div className="navbar-container">
        <div className="navbar-top">
          <Link to="/" className="navbar-brand">
            <h1>Visible</h1>
          </Link>

          {user && (
            <div className="menu-links">
              <Link to="/browse-gigs" className="nav-link">Browse Services</Link>
              <Link to="/browse-jobs" className="nav-link">Find Jobs</Link>
              <Link to="/create-gig" className="nav-link">Sell Service</Link>
              <Link to="/post-job" className="nav-link">Post Job</Link>
            </div>
          )}

          {!user ? (
            <div className="navbar-menu-top">
              <div className="auth-buttons">
                <button type="button" className="nav-link" onClick={() => { setAuthMode('signin'); setShowEmailForm(false); setAuthModalOpen(true); setAuthError(''); }}>Sign In</button>
                <button type="button" className="nav-link btn-primary" onClick={() => { setAuthMode('signup'); setShowEmailForm(false); setAuthModalOpen(true); setAuthError(''); }}>Sign Up</button>
              </div>
            </div>
          ) : (
            <div className="navbar-right">
              <button onClick={() => setNotificationsOpen(v => !v)} className="nav-link notification-btn" aria-expanded={notificationsOpen} aria-haspopup="true" aria-label="Notifications">
                <span className="bell-icon">🔔</span>
                {notifications.length > 0 && <span className="notification-badge">{notifications.length}</span>}
              </button>
              {notificationsOpen && (
                <div className="notifications-menu" role="menu">
                  {notifications.length > 0 ? (
                    <>
                      {notifications.map((notif, idx) => (
                        <div key={idx} className="notification-item" role="menuitem">
                          <p className="notif-message">{notif.message}</p>
                          <span className="notif-time">{notif.time}</span>
                        </div>
                      ))}
                    </>
                  ) : (
                    <div className="notification-item empty">
                      <p>No new notifications</p>
                    </div>
                  )}
                </div>
              )}

              <button onClick={() => setMessagesOpen(v => !v)} className="nav-link chat-btn" aria-expanded={messagesOpen} aria-haspopup="true" aria-label="Messages">
                <span className="chat-icon">💬</span>
                {messages.length > 0 && <span className="message-badge">{messages.length}</span>}
              </button>
              {messagesOpen && (
                <div className="messages-menu" role="menu">
                  {messages.length > 0 ? (
                    <>
                      {messages.map((msg, idx) => (
                        <Link key={idx} to="/messages" className="message-item" role="menuitem">
                          <p className="msg-sender">{msg.sender}</p>
                          <p className="msg-text">{msg.text}</p>
                          <span className="msg-time">{msg.time}</span>
                        </Link>
                      ))}
                    </>
                  ) : (
                    <div className="message-item empty">
                      <p>No new messages</p>
                    </div>
                  )}
                </div>
              )}

              <div className="account-wrap">
                <button onClick={() => setAccountOpen(v => !v)} className="nav-link account-btn" aria-expanded={accountOpen} aria-haspopup="true" aria-label="Open account menu">
                  {user && (user.avatar ? (
                    <img src={user.avatar} alt={user.displayName || 'Profile'} className="profile-pic" />
                  ) : (
                    <div className="avatar-fallback" title={user.displayName || user.email || 'Profile'}>
                      {(() => {
                        const name = user.displayName || user.username || user.email || '';
                        const parts = name.split(/\s+/).filter(Boolean);
                        if (parts.length === 0) return 'U';
                        if (parts.length === 1) return parts[0].slice(0,2).toUpperCase();
                        return (parts[0][0] + parts[parts.length-1][0]).toUpperCase();
                      })()}
                    </div>
                  ))}
                </button>
                {accountOpen && (
                  <div className="account-menu" role="menu">
                    <Link to={`/profile/${user.uid || user.id}`} className="account-item" role="menuitem">My account</Link>
                    <Link to="/account/password" className="account-item" role="menuitem">Change password</Link>
                    <Link to="/account/payments" className="account-item" role="menuitem">Payments</Link>
                    <Link to="/tasks" className="account-item" role="menuitem">My tasks</Link>
                    <Link to="/messages" className="account-item" role="menuitem">Messages</Link>
                    {user && (user.role === 'admin' || user.role === 'super_admin') && (
                      <Link to="/admin-dashboard" className="account-item" role="menuitem">Admin Dashboard</Link>
                    )}
                    <button onClick={() => { setAccountOpen(false); onLogout && onLogout(); }} className="account-item">Logout</button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {!hideSearch && (
          <div className="navbar-search-row">
            <div className="navbar-search">
              <input type="text" placeholder="Search for services..." />
            </div>
          </div>
        )}
      </div>

      {/* Page dim and auth modal */}
      <div className={`page-dim ${authModalOpen ? 'active' : ''}`} onClick={() => setAuthModalOpen(false)} />
      <div className={`auth-modal ${authModalOpen ? 'open' : ''}`} role="dialog" aria-modal={authModalOpen} aria-hidden={!authModalOpen} onClick={() => setAuthModalOpen(false)}>
        <div className="auth-modal-card" onClick={(e) => e.stopPropagation()}>
          <div className="auth-modal-left">
            <h2>Success starts here</h2>
            <ul>
              <li>Over 700 categories</li>
              <li>Quality work done faster</li>
              <li>Access to talent and businesses across the globe</li>
            </ul>
            <div style={{marginTop:20, textAlign:'center'}}>
              <img src="/placeholder-web.svg" alt="promo" style={{width:'80%',borderRadius:8}} />
            </div>
          </div>
          <div className="auth-modal-right">
            <div className="auth-header">
              <h3>{authMode === 'signin' ? 'Sign in to your account' : 'Create your account'}</h3>
              <p className="muted">{authMode === 'signin' ? "Don't have an account?" : 'Already have an account?'} <button className="link-like" onClick={() => { setAuthMode(authMode === 'signin' ? 'signup' : 'signin'); setShowEmailForm(false); setAuthError(''); }}>{authMode === 'signin' ? 'Join here' : 'Sign in'}</button></p>
            </div>

            {!showEmailForm ? (
              <div className="auth-actions">
                <button className="social-btn google" onClick={async () => {
                  setLoadingAuth(true); setAuthError('');
                  try {
                    const { idToken } = await signInWithGooglePopup();
                    const res = await axios.post('http://localhost:5000/api/auth/google', { idToken });
                    if (onAuth) onAuth(res.data.user);
                    setAuthModalOpen(false);
                  } catch (err) {
                    setAuthError(err.response?.data?.message || err.message || 'Google sign-in failed');
                  } finally { setLoadingAuth(false); }
                }}> 
                  <span className="icon">G</span> Continue with Google
                </button>

                <button className="email-btn" onClick={() => { setShowEmailForm(true); setAuthError(''); }}>
                  <span className="icon">✉️</span> Continue with email/username
                </button>

                <div className="or-sep"><span>OR</span></div>

                <div className="social-row">
                  <button className="social-btn apple">Apple</button>
                  <button className="social-btn facebook">Facebook</button>
                </div>
              </div>
            ) : (
              <div className="email-form-wrap">
                {authError && <p className="error">{authError}</p>}
                {authMode === 'signin' ? (
                  <form onSubmit={async (e) => {
                    e.preventDefault(); setLoadingAuth(true); setAuthError('');
                    try {
                      const res = await axios.post('http://localhost:5000/api/auth/signin', signinForm);
                      if (onAuth) onAuth(res.data.user);
                      setAuthModalOpen(false);
                    } catch (err) { setAuthError(err.response?.data?.message || err.message || 'Sign in failed'); } finally { setLoadingAuth(false); }
                  }}>
                    <input name="email" type="email" placeholder="Email" value={signinForm.email} onChange={(e)=>setSigninForm({...signinForm,email:e.target.value})} required />
                    <input name="password" type="password" placeholder="Password" value={signinForm.password} onChange={(e)=>setSigninForm({...signinForm,password:e.target.value})} required />
                    <button type="submit" className="btn-primary" disabled={loadingAuth}>{loadingAuth ? 'Signing In...' : 'Sign In'}</button>
                  </form>
                ) : (
                  <form onSubmit={async (e) => {
                    e.preventDefault(); setLoadingAuth(true); setAuthError('');
                    if (signupForm.password !== signupForm.confirmPassword) { setAuthError('Passwords do not match'); setLoadingAuth(false); return; }
                    try {
                      const res = await axios.post('http://localhost:5000/api/auth/signup', { username: signupForm.username, email: signupForm.email, password: signupForm.password });
                      if (onAuth) onAuth(res.data.user);
                      setAuthModalOpen(false);
                    } catch (err) { setAuthError(err.response?.data?.message || err.message || 'Sign up failed'); } finally { setLoadingAuth(false); }
                  }}>
                    <input name="username" type="text" placeholder="Username" value={signupForm.username} onChange={(e)=>setSignupForm({...signupForm,username:e.target.value})} required />
                    <input name="email" type="email" placeholder="Email" value={signupForm.email} onChange={(e)=>setSignupForm({...signupForm,email:e.target.value})} required />
                    <input name="password" type="password" placeholder="Password" value={signupForm.password} onChange={(e)=>setSignupForm({...signupForm,password:e.target.value})} required />
                    <input name="confirmPassword" type="password" placeholder="Confirm Password" value={signupForm.confirmPassword} onChange={(e)=>setSignupForm({...signupForm,confirmPassword:e.target.value})} required />
                    <button type="submit" className="btn-primary" disabled={loadingAuth}>{loadingAuth ? 'Creating Account...' : 'Sign Up'}</button>
                  </form>
                )}
                <div style={{marginTop:12}}>
                  <button className="link-like" onClick={() => setShowEmailForm(false)}>Back</button>
                </div>
              </div>
            )}
            <div style={{marginTop:12,fontSize:'12px',color:'#6b7280'}}>
              By continuing, you agree to the Terms of Service and may receive emails from us.
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;