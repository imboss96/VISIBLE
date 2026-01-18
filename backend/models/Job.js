const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  category: { type: String, required: true },
  budget: { type: Number, required: true },
  poster: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  proposals: [
    {
      freelancer: mongoose.Schema.Types.ObjectId,
      bidAmount: Number,
      proposal: String,
      createdAt: Date
    }
  ],
  selectedFreelancer: mongoose.Schema.Types.ObjectId,
  status: {
    type: String,
    enum: ['open', 'in_progress', 'completed', 'cancelled'],
    default: 'open'
  },
  skillsRequired: [String],
  tags: [String],
  active: { type: Boolean, default: true },
  flagged: { type: Boolean, default: false },
  flagReason: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Job', jobSchema);
