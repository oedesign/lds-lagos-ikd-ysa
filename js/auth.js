import { auth, db } from "./firebase.js";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import { doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const form = document.querySelector("#loginForm");
const msg = document.querySelector("#msg");

onAuthStateChanged(auth, (user) => {
  if (user && user.emailVerified) location.href = "activities.html";
});

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  msg.textContent = "";

  const data = Object.fromEntries(new FormData(form).entries());

  try {
    const cred = await signInWithEmailAndPassword(auth, data.email, data.password);

    if (!cred.user.emailVerified) {
      location.href = "verify.html";
      return;
    }

    try {
      await updateDoc(doc(db, "users", cred.user.uid), { emailVerified: true });
    } catch {}

    location.href = "activities.html";
  } catch (err) {
    msg.textContent = `❌ ${err.message}`;
  }
});
