const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Initialize Firebase Admin SDK
let serviceAccount;

if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  try {
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  } catch (err) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT environment variable contains invalid JSON: ' + err.message);
  }
} else if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
  const saPath = path.resolve(process.env.FIREBASE_SERVICE_ACCOUNT_PATH);
  if (!fs.existsSync(saPath)) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_PATH is set but file was not found: ' + saPath);
  }
  serviceAccount = JSON.parse(fs.readFileSync(saPath, 'utf8'));
} else {
  // Try a conventional fallback file in the project root
  const fallback = path.resolve(__dirname, '../../serviceAccountKey.json');
  if (fs.existsSync(fallback)) {
    serviceAccount = JSON.parse(fs.readFileSync(fallback, 'utf8'));
  } else {
    // No service account JSON found. If we're in development, provide a mock admin
    if (process.env.NODE_ENV !== 'production') {
      console.warn('⚠️  Firebase service account not found — using mock Firebase Admin for development.');

      const mockAdmin = {
        auth: () => ({
          verifyIdToken: async (idToken) => {
            if (!idToken) throw new Error('Mock verifyIdToken: missing idToken');
            // allow a JSON-encoded token for convenience in dev (e.g. to simulate uid/email)
            try {
              if (typeof idToken === 'string' && idToken.trim().startsWith('{')) {
                const parsed = JSON.parse(idToken);
                return {
                  uid: parsed.uid || parsed.sub || 'mock-uid',
                  email: parsed.email || parsed.email_address || `${parsed.uid || 'mock'}@example.com`,
                  name: parsed.name || parsed.displayName || 'Mock User',
                  picture: parsed.picture || null
                };
              }
            } catch (e) {
              // fall through
            }

            // simple deterministic mock: derive uid from token string
            const uid = String(idToken).slice(0, 64);
            return { uid, email: `${uid}@example.com`, name: 'Mock User', picture: null };
          }
        }),
        credential: { cert: () => ({}) },
        initializeApp: () => {}
      };

      const mockDb = {
        collection: () => ({ doc: () => ({ get: async () => ({ exists: false }) }) })
      };

      module.exports = { admin: mockAdmin, db: mockDb };
      return;
    }

    throw new Error('Firebase service account not configured. Set FIREBASE_SERVICE_ACCOUNT (JSON string) or FIREBASE_SERVICE_ACCOUNT_PATH (file path), or place serviceAccountKey.json at project root.');
  }
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: process.env.FIREBASE_PROJECT_ID || serviceAccount.project_id,
});

const db = admin.firestore();

module.exports = { admin, db };
