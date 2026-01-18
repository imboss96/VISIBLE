const express = require('express');
const User = require('../models/User');
const Gig = require('../models/Gig');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Get user profile
router.get('/profile/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Get user's gigs if they're a seller
    const gigs = await Gig.find({ seller: req.params.id }).select('title price rating');
    
    res.json({ ...user.toObject(), sellerGigs: gigs });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get current user profile (authenticated)
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update profile (authenticated)
router.put('/update', auth, async (req, res) => {
  try {
    const { firstName, lastName, bio, avatar, role } = req.body;
    const updateData = { updatedAt: new Date() };
    
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (bio) updateData.bio = bio;
    if (avatar) updateData.avatar = avatar;
    if (role && ['user', 'seller', 'moderator', 'admin'].includes(role)) {
      updateData.role = role;
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      updateData,
      { new: true }
    ).select('-password');
    
    res.json({ message: 'Profile updated', user });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Change password (authenticated)
router.post('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const user = await User.findById(req.userId);
    const isMatch = await user.matchPassword(currentPassword);
    
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Follow user
router.post('/:id/follow', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const targetUser = await User.findById(req.params.id);

    if (!targetUser) return res.status(404).json({ message: 'User not found' });
    if (req.userId === req.params.id) {
      return res.status(400).json({ message: 'Cannot follow yourself' });
    }

    if (!user.following.includes(req.params.id)) {
      user.following.push(req.params.id);
      targetUser.followers.push(req.userId);
      await user.save();
      await targetUser.save();
    }

    res.json({ message: 'User followed' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Unfollow user
router.post('/:id/unfollow', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const targetUser = await User.findById(req.params.id);

    if (!targetUser) return res.status(404).json({ message: 'User not found' });

    user.following = user.following.filter(id => id.toString() !== req.params.id);
    targetUser.followers = targetUser.followers.filter(id => id.toString() !== req.userId);
    await user.save();
    await targetUser.save();

    res.json({ message: 'User unfollowed' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get user's seller stats
router.get('/stats/:userId', async (req, res) => {
  try {
    const gigs = await Gig.find({ seller: req.params.userId });
    const totalOrders = gigs.reduce((sum, g) => sum + (g.orders || 0), 0);
    const avgRating = gigs.length > 0 
      ? (gigs.reduce((sum, g) => sum + (g.rating || 0), 0) / gigs.length).toFixed(1)
      : 0;

    res.json({
      totalGigs: gigs.length,
      totalOrders,
      avgRating,
      totalEarnings: 0 // Would be calculated from payments
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Search sellers
router.get('/search/sellers', async (req, res) => {
  try {
    const { query } = req.query;
    const sellers = await User.find({
      $or: [
        { username: { $regex: query, $options: 'i' } },
        { firstName: { $regex: query, $options: 'i' } },
        { lastName: { $regex: query, $options: 'i' } }
      ],
      role: 'seller'
    }).select('username avatar rating bio').limit(20);

    res.json(sellers);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
