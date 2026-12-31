import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

export const firebaseConfig = {
  apiKey: 'AIzaSyAPJ-fR5FJ7XTdWZ4Rn8kdj2otQ-bBMM20',
  authDomain: 'my-online-shop-756ba.firebaseapp.com',
  projectId: 'my-online-shop-756ba',
  storageBucket: 'my-online-shop-756ba.firebasestorage.app',
  messagingSenderId: '316373773041',
  appId: '1:316373773041:web:5ecb4c9272d4abba1c9750',
  measurementId: 'G-BYLVC274MF',
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Safely initialize Analytics in supported browser environments only
export let analytics: Analytics | null = null;
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      // Analytics unavailable in restricted browser contexts
    });
}

export const isFirebaseConfigured = true;

export const FIRESTORE_COLLECTIONS = {
  settingsDoc: 'settings/global',
  products: 'products',
  orders: 'orders',
  users: 'users',
  usernames: 'usernames',
  chats: 'chats',
  messages: 'messages',
} as const;
