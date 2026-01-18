// Simple seed script for development
// Usage: node scripts/seed.js [--force]

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Gig = require('../models/Gig');
const Job = require('../models/Job');

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  console.error('MONGODB_URI not set. Create backend/.env or set environment variables.');
  process.exit(1);
}

async function main() {
  try {
    await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true, serverSelectionTimeoutMS: 10000 });
    console.log('Connected to MongoDB for seeding.');

    const force = process.argv.includes('--force');

    const userCount = await User.countDocuments();
    if (userCount > 0 && !force) {
      console.log('Database already has users; run with `--force` to wipe and reseed.');
      process.exit(0);
    }

    if (force) {
      console.log('Clearing Users, Gigs, Jobs collections...');
      await Promise.all([User.deleteMany({}), Gig.deleteMany({}), Job.deleteMany({})]);
    }

    console.log('Creating sample users...');
    const admin = new User({ username: 'admin', email: 'admin@example.com', password: 'password123', role: 'admin' });
    const seller1 = new User({ username: 'alice', email: 'alice@example.com', password: 'password123', role: 'seller' });
    const seller2 = new User({ username: 'bob', email: 'bob@example.com', password: 'password123', role: 'seller' });
    const buyer = new User({ username: 'carol', email: 'carol@example.com', password: 'password123', role: 'user' });

    await admin.save();
    await seller1.save();
    await seller2.save();
    await buyer.save();

    console.log('Sample users created:');
    console.log(' - admin -> admin@example.com / password123');
    console.log(' - alice -> alice@example.com / password123 (seller)');
    console.log(' - bob -> bob@example.com / password123 (seller)');
    console.log(' - carol -> carol@example.com / password123 (buyer)');

    console.log('Creating sample gigs...');
    const gigs = [
      { title: 'Logo Design', description: 'Professional logo design', category: 'Graphics & Design', seller: seller1._id, price: 50, deliveryTime: 3, tags: ['logo','brand'], trending: true, popular: true },
      { title: 'Website Development', description: 'Fullstack website using React and Node', category: 'Programming & Tech', seller: seller2._id, price: 800, deliveryTime: 14, tags: ['website','react','node'], trending: true },
      { title: 'Social Media Video', description: 'Short promotional video for social media', category: 'Video & Animation', seller: seller1._id, price: 120, deliveryTime: 5, tags: ['video','promo'], popular: true }
    ];

    const createdGigs = await Gig.insertMany(gigs);
    console.log(`Created ${createdGigs.length} gigs.`);

    console.log('Creating sample jobs...');
    const jobs = [
      { title: 'Looking for a logo', description: 'Need a logo for my startup', category: 'Graphics & Design', poster: buyer._id, budget: 100, active: true },
      { title: 'E-commerce website', description: 'Build an online store', category: 'Programming & Tech', poster: buyer._id, budget: 2000, active: true }
    ];

    const createdJobs = await Job.insertMany(jobs);
    console.log(`Created ${createdJobs.length} jobs.`);

    // link created gigs to sellers' createdGigs arrays for convenience
    await User.findByIdAndUpdate(seller1._id, { $push: { createdGigs: { $each: createdGigs.filter(g => g.seller.toString() === seller1._id.toString()).map(g => g._id) } } });
    await User.findByIdAndUpdate(seller2._id, { $push: { createdGigs: { $each: createdGigs.filter(g => g.seller.toString() === seller2._id.toString()).map(g => g._id) } } });

    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

main();
