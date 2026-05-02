import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCAAUay0xetIJQLIj41VXP8xV_GegptiGQ",
  authDomain: "fir-final-897ed.firebaseapp.com",
  projectId: "fir-final-897ed",
  storageBucket: "fir-final-897ed.firebasestorage.app",
  messagingSenderId: "46486494762",
  appId: "1:46486494762:web:6ece15e0bbc0ac6c4e6d53",
  measurementId: "G-KWDE0SRXBJ"
};


const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);