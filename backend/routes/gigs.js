const express = require('express');
const Gig = require('../models/Gig');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Get all gigs with optional filtering
router.get('/', async (req, res) => {
  try {
    const { category, search, sortBy, limit = 50 } = req.query;
    let query = { active: true, flagged: false };

    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    let queryBuilder = Gig.find(query).populate('seller', 'username avatar rating');
    
    if (sortBy === 'rating') queryBuilder = queryBuilder.sort({ rating: -1 });
    else if (sortBy === 'price_low') queryBuilder = queryBuilder.sort({ price: 1 });
    else if (sortBy === 'price_high') queryBuilder = queryBuilder.sort({ price: -1 });
    else queryBuilder = queryBuilder.sort({ createdAt: -1 });

    const gigs = await queryBuilder.limit(parseInt(limit));
    res.json(gigs);
  } catch (err) {
    console.error('/api/gigs error:', err);
    res.json([]);
  }
});

// Get trending gigs
router.get('/trending', async (req, res) => {
  try {
    const trendingGigs = await Gig.find({ trending: true, active: true, flagged: false })
      .populate('seller', 'username avatar rating')
      .limit(20);
    res.json(trendingGigs);
  } catch (err) {
    console.error('/api/gigs/trending error:', err);
    res.json([]);
  }
});

// Get popular gigs
router.get('/popular', async (req, res) => {
  try {
    const popularGigs = await Gig.find({ popular: true, active: true, flagged: false })
      .populate('seller', 'username avatar rating')
      .limit(20);
    res.json(popularGigs);
  } catch (err) {
    console.error('/api/gigs/popular error:', err);
    res.json([]);
  }
});

// Get user's gigs
router.get('/user/:userId', async (req, res) => {
  try {
    const gigs = await Gig.find({ seller: req.params.userId })
      .populate('seller', 'username avatar rating');
    res.json(gigs);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get single gig
router.get('/:id', async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id)
      .populate('seller', 'username avatar rating bio email');
    if (!gig) return res.status(404).json({ message: 'Gig not found' });
    res.json(gig);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Create gig (authenticated)
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, category, price, deliveryTime, tags, image } = req.body;

    if (!title || !category || !price || !deliveryTime) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const gig = new Gig({
      title,
      description,
      category,
      seller: req.userId,
      price,
      deliveryTime,
      image: image || '/placeholder-logo.jpg',
      tags: tags || []
    });

    await gig.save();
    await gig.populate('seller', 'username avatar rating');
    res.status(201).json({ message: 'Gig created successfully', gig });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update gig (authenticated, seller only)
router.put('/:id', auth, async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return res.status(404).json({ message: 'Gig not found' });
    if (gig.seller.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this gig' });
    }

    const { title, description, category, price, deliveryTime, tags, image } = req.body;
    if (title) gig.title = title;
    if (description) gig.description = description;
    if (category) gig.category = category;
    if (price) gig.price = price;
    if (deliveryTime) gig.deliveryTime = deliveryTime;
    if (image) gig.image = image;
    if (tags) gig.tags = tags;
    gig.updatedAt = new Date();

    await gig.save();
    await gig.populate('seller', 'username avatar rating');
    res.json({ message: 'Gig updated successfully', gig });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete gig (authenticated, seller only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return res.status(404).json({ message: 'Gig not found' });
    if (gig.seller.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this gig' });
    }

    await Gig.findByIdAndDelete(req.params.id);
    res.json({ message: 'Gig deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
