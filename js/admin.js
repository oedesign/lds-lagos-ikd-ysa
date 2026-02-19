import { auth, db } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  doc,
  getDoc,
  addDoc,
  collection,
  getDocs,
  query,
  orderBy,
  Timestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

function $(s) { return document.querySelector(s); }

$("#logoutBtn")?.addEventListener("click", async () => {
  await signOut(auth);
  location.href = "login.html";
});

async function requireVerifiedAuth() {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, (user) => {
      if (!user) { location.href = "login.html"; return; }
      if (!user.emailVerified) { location.href = "verify.html"; return; }
      resolve(user);
    });
  });
}

async function isAdmin(uid) {
  const aRef = doc(db, "admins", uid);
  const aSnap = await getDoc(aRef);
  return aSnap.exists();
}

function downloadCSV(filename, rows) {
  const escape = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const csv = rows.map(r => r.map(escape).join(",")).join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function fmt(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleString();
}

(async function init() {
  const user = await requireVerifiedAuth();

  const status = $("#adminStatus");
  const ok = await isAdmin(user.uid);

  if (!ok) {
    status.textContent = "❌ You are not an admin. Ask the stake tech/admin to add your UID into /admins/{UID}.";
    $("#activityForm")?.querySelectorAll("input, textarea, select, button").forEach(el => el.disabled = true);
    $("#exportBtn").disabled = true;
    return;
  }

  status.textContent = "✅ Admin access granted.";

  const form = $("#activityForm");
  const createMsg = $("#createMsg");

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    createMsg.textContent = "";

    const data = Object.fromEntries(new FormData(form).entries());
    const reqs = (data.requirements || "")
      .split("\n")
      .map(s => s.trim())
      .filter(Boolean);

    const parts = (data.date || "").split("-").map(Number);
    const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);

    try {
      await addDoc(collection(db, "activities"), {
        title: data.title,
        category: data.category,
        location: data.location,
        date: Timestamp.fromDate(dateObj),
        description: data.description,
        requirements: reqs,
        requiresRegistration: !!data.requiresRegistration,
        createdAt: Timestamp.now(),
      });

      createMsg.textContent = "✅ Activity created successfully.";
      form.reset();
      await loadRegistrations();
    } catch (err) {
      createMsg.textContent = `❌ ${err.message}`;
    }
  });

  $("#exportBtn")?.addEventListener("click", async () => {
    const rows = await getRegistrationRowsForCSV();
    const filename = `registrations-${new Date().toISOString().slice(0,10)}.csv`;
    downloadCSV(filename, rows);
  });

  await loadRegistrations();
})();

async function loadRegistrations() {
  const tbody = $("#regTable tbody");
  const regMsg = $("#regMsg");
  tbody.innerHTML = "";
  regMsg.textContent = "";

  const qRef = query(collection(db, "registrations"), orderBy("createdAt", "desc"));
  const snap = await getDocs(qRef);

  if (snap.empty) {
    regMsg.textContent = "No registrations yet.";
    return;
  }

  const rows = snap.docs.map(d => ({ id: d.id, ...d.data() }));

  tbody.innerHTML = rows.map(r => `
    <tr>
      <td>${fmt(r.createdAt)}</td>
      <td>${r.activityTitle || r.activityId || ""}</td>
      <td>${r.fullName || ""}</td>
      <td>${r.gender || ""}</td>
      <td>${r.ageRange || ""}</td>
      <td>${r.ward || ""}</td>
      <td>${r.phone || ""}</td>
    </tr>
  `).join("");
}

async function getRegistrationRowsForCSV() {
  const qRef = query(collection(db, "registrations"), orderBy("createdAt", "desc"));
  const snap = await getDocs(qRef);

  const header = ["CreatedAt", "ActivityTitle", "FullName", "Gender", "AgeRange", "Ward", "Phone", "UserId"];
  const data = snap.docs.map(d => {
    const r = d.data();
    const dt = r.createdAt?.toDate ? r.createdAt.toDate().toISOString() : "";
    return [dt, r.activityTitle || "", r.fullName || "", r.gender || "", r.ageRange || "", r.ward || "", r.phone || "", r.userId || ""];
  });

  return [header, ...data];
}
