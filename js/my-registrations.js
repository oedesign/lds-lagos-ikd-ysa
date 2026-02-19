import { auth, db } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import { collection, getDocs, query, where, orderBy } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

function $(s) { return document.querySelector(s); }

$("#logoutBtn")?.addEventListener("click", async () => {
  await signOut(auth);
  location.href = "login.html";
});

function fmt(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleString();
}

onAuthStateChanged(auth, async (user) => {
  if (!user) { location.href = "login.html"; return; }
  if (!user.emailVerified) { location.href = "verify.html"; return; }

  const tbody = $("#myRegTable tbody");
  const msg = $("#msg");

  tbody.innerHTML = "";
  msg.textContent = "";

  const qRef = query(
    collection(db, "registrations"),
    where("userId", "==", user.uid),
    orderBy("createdAt", "desc")
  );

  const snap = await getDocs(qRef);

  if (snap.empty) {
    msg.textContent = "No registrations yet. Go to Activities and register.";
    return;
  }

  const rows = snap.docs.map(d => d.data());

  tbody.innerHTML = rows.map(r => `
    <tr>
      <td>${fmt(r.createdAt)}</td>
      <td>${r.activityTitle || r.activityId || ""}</td>
      <td>${r.fullName || ""}</td>
      <td>${r.ward || ""}</td>
      <td>${r.phone || ""}</td>
    </tr>
  `).join("");
});
