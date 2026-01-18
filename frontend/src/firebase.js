// firebase client initialization
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// VITE_FIREBASE_CONFIG should be a JSON string in env, e.g. VITE_FIREBASE_CONFIG={...}
const raw = import.meta.env.VITE_FIREBASE_CONFIG || '';
let firebaseConfig = {};
if (raw && typeof raw === 'string') {
  try {
    firebaseConfig = JSON.parse(raw);
  } catch (e) {
    // ignore parse error and try individual env vars below
    console.warn('Could not parse VITE_FIREBASE_CONFIG; falling back to individual VITE_FIREBASE_* vars');
  }
}

// Fallback to individual env vars if VITE_FIREBASE_CONFIG not provided or invalid
if (!firebaseConfig || !firebaseConfig.apiKey) {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET;
  const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID;

  if (apiKey) {
    firebaseConfig = {
      apiKey,
      authDomain,
      projectId,
      storageBucket,
      messagingSenderId,
      appId
    };
  }
}

if (!firebaseConfig || !firebaseConfig.apiKey) {
  throw new Error('Missing Firebase configuration. Set VITE_FIREBASE_CONFIG or individual VITE_FIREBASE_* environment variables.');
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const db = getFirestore(app);

export async function signInWithGooglePopup() {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  const idToken = await user.getIdToken();
  return { user, idToken };
}

export { auth };
export { db };
