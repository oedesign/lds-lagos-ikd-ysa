import { auth } from "./firebase.js";
import { onAuthStateChanged, sendEmailVerification } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

const msg = document.querySelector("#msg");
const resendBtn = document.querySelector("#resendBtn");
const refreshBtn = document.querySelector("#refreshBtn");

let currentUser = null;

function setMessage(text) { msg.textContent = text; }

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    location.href = "login.html";
    return;
  }
  currentUser = user;

  if (user.emailVerified) {
    location.href = "activities.html";
  } else {
    setMessage(`Signed in as ${user.email}. Not verified yet.`);
  }
});

resendBtn?.addEventListener("click", async () => {
  if (!currentUser) return;
  try {
    await sendEmailVerification(currentUser);
    setMessage("✅ Verification email sent. Check inbox/spam.");
  } catch (err) {
    setMessage(`❌ ${err.message}`);
  }
});

refreshBtn?.addEventListener("click", async () => {
  if (!currentUser) return;
  try {
    await currentUser.reload();
    if (auth.currentUser?.emailVerified) location.href = "activities.html";
    else setMessage("⚠️ Still not verified. Verify your email, then click Refresh again.");
  } catch (err) {
    setMessage(`❌ ${err.message}`);
  }
});
