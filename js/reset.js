import { auth } from "./firebase.js";
import { sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

const form = document.querySelector("#resetForm");
const msg = document.querySelector("#msg");

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  msg.textContent = "";

  const { email } = Object.fromEntries(new FormData(form).entries());

  try {
    await sendPasswordResetEmail(auth, email);
    msg.textContent = "✅ Reset link sent. Check your email inbox/spam.";
    form.reset();
  } catch (err) {
    msg.textContent = `❌ ${err.message}`;
  }
});
