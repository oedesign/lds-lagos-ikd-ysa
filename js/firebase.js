import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

// ✅ Replace with your Firebase config from Firebase Console → Project settings → Your apps
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB8oRzgkknr25WEFtmIUSg9SV9mUAPbdrs",
  authDomain: "ikorodu-ysa.firebaseapp.com",
  projectId: "ikorodu-ysa",
  storageBucket: "ikorodu-ysa.firebasestorage.app",
  messagingSenderId: "727407266784",
  appId: "1:727407266784:web:12151e35ee3cd43c61b985",
  measurementId: "G-JPLT0EJXD0"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
