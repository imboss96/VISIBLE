const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// MongoDB Connection
// Support connection strings with a <db_password> placeholder.
// If your `.env` contains a URI like `mongodb+srv://user:<db_password>@...`,
// set `MONGODB_PASSWORD` in your environment and the placeholder will be replaced.
let mongoUri = process.env.MONGODB_URI || '';
if (mongoUri.includes('<db_password>')) {
  if (process.env.MONGODB_PASSWORD) {
    mongoUri = mongoUri.replace('<db_password>', encodeURIComponent(process.env.MONGODB_PASSWORD));
  } else {
    console.error('\n✗ MONGODB_URI contains a <db_password> placeholder but MONGODB_PASSWORD is not set.');
    console.error('  Please set MONGODB_PASSWORD in your environment or replace <db_password> in MONGODB_URI with the password.');
    console.error('  Example: set MONGODB_URI=mongodb+srv://user:YOUR_PASSWORD@cluster0.mongodb.net/visible\n');
  }
}

if (!mongoUri) {
  console.error('\n✗ MONGODB_URI environment variable is empty or not provided. The app cannot connect to MongoDB.');
  console.error('  Create a backend/.env file (not committed) with MONGODB_URI or set the variable in your environment.');
} else {
  // Use a reasonably short serverSelectionTimeoutMS so connection problems surface quickly in dev.
  mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 10000
  })
  .then(() => console.log('✓ MongoDB Connected'))
  .catch(err => {
    console.error('✗ MongoDB Error:');
    // Print helpful diagnostic fields commonly useful for Atlas connection issues
    try {
      console.error('  name:', err.name);
      console.error('  message:', err.message);
      if (err.reason) console.error('  reason:', err.reason);
      if (err.reason && err.reason.code) console.error('  reason.code:', err.reason.code);
      if (err.errorLabels) console.error('  errorLabels:', err.errorLabels);
      console.error(err);
    } catch (e) {
      console.error(err);
    }
    console.error('\nCommon causes: wrong credentials, IP access list in Atlas not allowing your IP, or network/DNS issues.');
    console.error('See https://www.mongodb.com/docs/atlas/security-ip-access-list/ to add your IP or allow 0.0.0.0/0 temporarily for testing.');
  });
}

// Firebase Admin SDK initialized in config
require('./config/firebase');

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/gigs', require('./routes/gigs'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/users', require('./routes/users'));
app.use('/api/search', require('./routes/search'));
app.use('/api/admin', require('./routes/admin'));

// Base route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Visible API' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
