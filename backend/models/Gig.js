const mongoose = require('mongoose');

const gigSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  category: { type: String, required: true },
  subcategory: String,
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  price: { type: Number, required: true },
  image: String,
  images: [String],
  rating: { type: Number, default: 0 },
  reviews: { type: Number, default: 0 },
  orders: { type: Number, default: 0 },
  deliveryTime: { type: Number, required: true }, // in days
  tags: [String],
  trending: { type: Boolean, default: false },
  popular: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
  flagged: { type: Boolean, default: false },
  flagReason: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Gig', gigSchema);
