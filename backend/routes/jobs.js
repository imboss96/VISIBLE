const express = require('express');
const Job = require('../models/Job');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Get all jobs with filtering
router.get('/', async (req, res) => {
  try {
    const { category, search, sortBy, limit = 50 } = req.query;
    let query = { active: true, flagged: false, status: 'open' };

    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    let queryBuilder = Job.find(query)
      .populate('poster', 'username avatar')
      .populate('selectedFreelancer', 'username avatar');
    
    if (sortBy === 'budget_high') queryBuilder = queryBuilder.sort({ budget: -1 });
    else if (sortBy === 'budget_low') queryBuilder = queryBuilder.sort({ budget: 1 });
    else queryBuilder = queryBuilder.sort({ createdAt: -1 });

    const jobs = await queryBuilder.limit(parseInt(limit));
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get user's posted jobs
router.get('/posted/:userId', async (req, res) => {
  try {
    const jobs = await Job.find({ poster: req.params.userId })
      .populate('poster', 'username avatar')
      .populate('selectedFreelancer', 'username avatar')
      .populate('proposals.freelancer', 'username avatar rating');
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get single job
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('poster', 'username avatar bio email')
      .populate('selectedFreelancer', 'username avatar bio email rating')
      .populate('proposals.freelancer', 'username avatar rating');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Create job (authenticated)
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, category, budget, skillsRequired, tags } = req.body;

    if (!title || !category || !budget) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const job = new Job({
      title,
      description,
      category,
      budget,
      poster: req.userId,
      skillsRequired: skillsRequired || [],
      tags: tags || []
    });

    await job.save();
    await job.populate('poster', 'username avatar');
    res.status(201).json({ message: 'Job posted successfully', job });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update job (authenticated, poster only)
router.put('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.poster.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this job' });
    }

    const { title, description, category, budget, skillsRequired, tags, status } = req.body;
    if (title) job.title = title;
    if (description) job.description = description;
    if (category) job.category = category;
    if (budget) job.budget = budget;
    if (skillsRequired) job.skillsRequired = skillsRequired;
    if (tags) job.tags = tags;
    if (status && ['open', 'in_progress', 'completed', 'cancelled'].includes(status)) {
      job.status = status;
    }
    job.updatedAt = new Date();

    await job.save();
    await job.populate('poster', 'username avatar');
    res.json({ message: 'Job updated successfully', job });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete job (authenticated, poster only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.poster.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: 'Job deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Submit proposal for job (authenticated)
router.post('/:id/propose', auth, async (req, res) => {
  try {
    const { bidAmount, proposal } = req.body;
    if (!bidAmount || !proposal) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    // Check if already proposed
    const existingProposal = job.proposals.find(p => p.freelancer.toString() === req.userId);
    if (existingProposal) {
      return res.status(400).json({ message: 'You have already submitted a proposal' });
    }

    job.proposals.push({
      freelancer: req.userId,
      bidAmount,
      proposal,
      createdAt: new Date()
    });

    await job.save();
    await job.populate('proposals.freelancer', 'username avatar rating');
    res.json({ message: 'Proposal submitted', job });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Accept proposal (authenticated, job poster only)
router.post('/:id/accept-proposal/:freelancerId', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.poster.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const proposal = job.proposals.find(p => p.freelancer.toString() === req.params.freelancerId);
    if (!proposal) return res.status(404).json({ message: 'Proposal not found' });

    job.selectedFreelancer = req.params.freelancerId;
    job.status = 'in_progress';
    await job.save();

    res.json({ message: 'Proposal accepted', job });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Reject proposal (authenticated, job poster only)
router.post('/:id/reject-proposal/:freelancerId', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.poster.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    job.proposals = job.proposals.filter(p => p.freelancer.toString() !== req.params.freelancerId);
    await job.save();

    res.json({ message: 'Proposal rejected', job });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Complete job (authenticated, job poster only)
router.post('/:id/complete', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.poster.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    job.status = 'completed';
    await job.save();

    res.json({ message: 'Job marked as completed', job });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
