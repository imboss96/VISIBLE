const express = require('express');
const User = require('../models/User');
const Gig = require('../models/Gig');
const Job = require('../models/Job');
const { auth, adminOnly, moderatorOnly } = require('../middleware/auth');
const router = express.Router();

// Get all flagged gigs (moderator)
router.get('/flagged-gigs', auth, moderatorOnly, async (req, res) => {
  try {
    const flaggedGigs = await Gig.find({ flagged: true })
      .populate('seller', 'username email');
    res.json(flaggedGigs);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get all flagged jobs (moderator)
router.get('/flagged-jobs', auth, moderatorOnly, async (req, res) => {
  try {
    const flaggedJobs = await Job.find({ flagged: true })
      .populate('poster', 'username email');
    res.json(flaggedJobs);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Approve gig (moderator)
router.put('/approve-gig/:id', auth, moderatorOnly, async (req, res) => {
  try {
    const gig = await Gig.findByIdAndUpdate(
      req.params.id,
      { flagged: false, flagReason: null, active: true },
      { new: true }
    );
    res.json({ message: 'Gig approved', gig });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Unlist gig (moderator)
router.put('/unlist-gig/:id', auth, moderatorOnly, async (req, res) => {
  try {
    const { reason } = req.body;
    const gig = await Gig.findByIdAndUpdate(
      req.params.id,
      { active: false, flagged: true, flagReason: reason },
      { new: true }
    );
    res.json({ message: 'Gig unlisted', gig });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Unlist job (moderator)
router.put('/unlist-job/:id', auth, moderatorOnly, async (req, res) => {
  try {
    const { reason } = req.body;
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { active: false, flagged: true, flagReason: reason },
      { new: true }
    );
    res.json({ message: 'Job unlisted', job });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update user role (admin only)
router.put('/user/:id/role', auth, adminOnly, async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');
    res.json({ message: 'User role updated', user });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete user (admin only)
router.delete('/user/:id', auth, adminOnly, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted', user });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get all users (admin)
router.get('/users', auth, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
