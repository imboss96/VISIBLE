import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import SignUp from './pages/SignUp';
import SignIn from './pages/SignIn';
import Profile from './pages/Profile';
import AccountPassword from './pages/AccountPassword';
import AccountPayments from './pages/AccountPayments';
import Tasks from './pages/Tasks';
import Messages from './pages/Messages';
import CreateGig from './pages/CreateGig';
import PostJob from './pages/PostJob';
import AdminDashboard from './pages/AdminDashboard';
import './App.css';
import Footer from './components/Footer';

function App() {
  const [user, setUser] = useState(null);

  // Keep CSS var --navbar-height updated to the actual navbar height so content is never hidden.
  useEffect(() => {
    const setNavbarHeight = () => {
      try {
        const el = document.querySelector('.navbar');
        if (!el) return;
        const h = Math.ceil(el.getBoundingClientRect().height);
        document.documentElement.style.setProperty('--navbar-height', `${h}px`);
        const content = document.querySelector('.app-content');
        if (content) content.style.paddingTop = `${h}px`;
      } catch (err) {
        // ignore
      }
    };

    setNavbarHeight();
    window.addEventListener('resize', setNavbarHeight);
    // also on spa navigation changes, a small timeout to re-measure
    const obs = new MutationObserver(() => setTimeout(setNavbarHeight, 60));
    obs.observe(document.body, { childList: true, subtree: true });
    return () => { window.removeEventListener('resize', setNavbarHeight); obs.disconnect(); };
  }, []);

  useEffect(() => {
    // listen for Firebase auth state and load user profile from Firestore
    const un = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        return;
      }

      try {
        const docRef = doc(db, 'users', fbUser.uid);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          setUser({ uid: fbUser.uid, ...snap.data() });
        } else {
          setUser({ uid: fbUser.uid, email: fbUser.email, displayName: fbUser.displayName });
        }
      } catch (err) {
        // Firestore permission errors are common in local/dev setups without proper rules.
        // Fall back silently to the basic Firebase user info to avoid noisy console errors.
        if (err && err.code === 'permission-denied') {
          console.warn('Firestore permission denied when loading profile — falling back to basic auth info.');
        } else {
          console.warn('Could not fetch user profile from Firestore; falling back to basic auth info.', err);
        }
        setUser({ uid: fbUser.uid, email: fbUser.email, displayName: fbUser.displayName });
      }
    });

    return () => un();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.warn('Sign out failed:', err);
    }
    setUser(null);
    window.location.href = '/';
  };

  const handleAuth = (userObj) => {
    // called after successful auth flows in the modal/backend
    setUser(userObj);
  };

  return (
    <Router>
      <Navbar user={user} onLogout={handleLogout} onAuth={handleAuth} />
      <div className="app-content">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/profile/:id" element={<Profile />} />
        <Route path="/account/password" element={<AccountPassword />} />
        <Route path="/account/payments" element={<AccountPayments />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/create-gig" element={<CreateGig />} />
        <Route path="/post-job" element={<PostJob />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
      </Routes>
      <Footer />
      </div>
    </Router>
  );
}

export default App;
