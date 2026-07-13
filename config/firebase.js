import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore'; // 1. Tambahkan import ini
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyCYHSvyJ45eJGMVC9yw_HtGYHojLQy5awE",
  authDomain: "subtrack-app-9c1c1.firebaseapp.com",
  projectId: "subtrack-app-9c1c1",
  storageBucket: "subtrack-app-9c1c1.firebasestorage.app",
  messagingSenderId: "667135243617",
  appId: "1:667135243617:web:048b0cc17de9e16b448120",
  measurementId: "G-7T1989K1Q2"
};

const app = initializeApp(firebaseConfig);

const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

// 2. Inisialisasi Firestore database
const db = getFirestore(app);

// 3. Eksport db bersama dengan auth
export { auth, db };
