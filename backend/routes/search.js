const express = require('express');
const Gig = require('../models/Gig');
const Job = require('../models/Job');
const User = require('../models/User');
const router = express.Router();

// Search all (gigs, jobs, users)
router.get('/', async (req, res) => {
  try {
    const { q, type } = req.query;

    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const query = { $regex: q, $options: 'i' };
    let results = {};

    if (!type || type === 'gigs') {
      results.gigs = await Gig.find({
        $or: [{ title: query }, { description: query }, { tags: query }],
        active: true,
        flagged: false
      }).limit(20);
    }

    if (!type || type === 'jobs') {
      results.jobs = await Job.find({
        $or: [{ title: query }, { description: query }, { tags: query }],
        active: true,
        flagged: false,
        status: 'open'
      }).limit(20);
    }

    if (!type || type === 'users') {
      results.users = await User.find({
        $or: [{ username: query }, { firstName: query }, { lastName: query }],
        verified: true
      }).select('-password').limit(20);
    }

    res.json(results);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
