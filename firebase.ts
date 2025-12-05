import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Firebase config for your project (kept in sync with web config)
const firebaseConfig = {
  apiKey: 'AIzaSyB5E0hnads-_UVExBExGP2RsHPK02bibv0',
  authDomain: 'chatapp-ba460.firebaseapp.com',
  projectId: 'chatapp-ba460',
  storageBucket: 'chatapp-ba460.firebasestorage.app',
  messagingSenderId: '750405504268',
  appId: '1:750405504268:web:9982834d162d95e55b4d29',
  measurementId: 'G-KQ82NJZ4B0',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
