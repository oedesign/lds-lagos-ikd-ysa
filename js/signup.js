import { auth, db } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const form = document.querySelector("#signupForm");
const msg = document.querySelector("#msg");

onAuthStateChanged(auth, (user) => {
  if (user && user.emailVerified) location.href = "activities.html";
});

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  msg.textContent = "";

  const data = Object.fromEntries(new FormData(form).entries());

  if (data.password !== data.confirmPassword) {
    msg.textContent = "❌ Passwords do not match.";
    return;
  }

  try {
    const cred = await createUserWithEmailAndPassword(auth, data.email, data.password);

    await updateProfile(cred.user, { displayName: data.fullName });

    await setDoc(doc(db, "users", cred.user.uid), {
      fullName: data.fullName,
      email: data.email,
      createdAt: serverTimestamp(),
      emailVerified: false
    });

    await sendEmailVerification(cred.user);

    msg.textContent = "✅ Account created. Verification email sent. Please verify, then login.";
    await signOut(auth);
  } catch (err) {
    msg.textContent = `❌ ${err.message}`;
  }
});
