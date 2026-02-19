import { auth, db } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  collection,
  getDocs,
  query,
  orderBy,
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

function $(sel) { return document.querySelector(sel); }

function fmtDate(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toDateString();
}

async function requireVerifiedAuth() {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, (user) => {
      if (!user) {
        location.href = "login.html";
        return;
      }
      if (!user.emailVerified) {
        location.href = "verify.html";
        return;
      }
      resolve(user);
    });
  });
}

$("#logoutBtn")?.addEventListener("click", async () => {
  await signOut(auth);
  location.href = "login.html";
});

async function loadActivities() {
  await requireVerifiedAuth();

  const list = $("#list");
  if (!list) return;

  const search = $("#search");
  const category = $("#category");

  const qRef = query(collection(db, "activities"), orderBy("date", "asc"));
  const snap = await getDocs(qRef);
  const activities = snap.docs.map(d => ({ id: d.id, ...d.data() }));

  function card(a) {
    return `
      <article class="card">
        <div class="pill">${a.category || "Activity"}</div>
        <h3>${a.title || "Untitled"}</h3>
        <p class="muted">${a.location || ""} • ${fmtDate(a.date)}</p>
        <p>${a.description || ""}</p>
        <a class="btn ghost" href="activity.html?id=${encodeURIComponent(a.id)}">View details</a>
      </article>
    `;
  }

  function render() {
    const text = (search.value || "").toLowerCase().trim();
    const cat = category.value;

    const filtered = activities.filter(a => {
      const hay = `${a.title || ""} ${a.description || ""} ${a.category || ""}`.toLowerCase();
      const matchesText = hay.includes(text);
      const matchesCat = cat === "all" || a.category === cat;
      return matchesText && matchesCat;
    });

    list.innerHTML = filtered.length
      ? filtered.map(card).join("")
      : `<p class="muted">No activities found.</p>`;
  }

  search?.addEventListener("input", render);
  category?.addEventListener("change", render);
  render();
}

async function loadActivityAndRegister() {
  const user = await requireVerifiedAuth();

  const details = $("#details");
  if (!details) return;

  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  if (!id) {
    details.innerHTML = `<h2>Activity not found</h2>`;
    return;
  }

  const ref = doc(db, "activities", id);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    details.innerHTML = `<h2>Activity not found</h2>`;
    return;
  }

  const a = { id: snap.id, ...snap.data() };

  details.innerHTML = `
    <div class="pill">${a.category || "Activity"}</div>
    <h1>${a.title || ""}</h1>
    <p class="muted">${a.location || ""} • ${fmtDate(a.date)}</p>
    <p>${a.description || ""}</p>
    <h3>Requirements</h3>
    <ul>${(a.requirements || []).map(r => `<li>${r}</li>`).join("")}</ul>
    <p class="muted">${a.requiresRegistration ? "Registration required." : "Registration optional (you can still register here)."}</p>
  `;

  const form = $("#regForm");
  const msg = $("#msg");

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.textContent = "";

    const data = Object.fromEntries(new FormData(form).entries());

    const regId = `${a.id}_${user.uid}`;
    const regRef = doc(db, "registrations", regId);

    try {
      const existing = await getDoc(regRef);
      if (existing.exists()) {
        msg.textContent = "⚠️ You have already registered for this activity.";
        return;
      }

      await setDoc(regRef, {
        activityId: a.id,
        activityTitle: a.title || "",
        userId: user.uid,
        fullName: data.fullName,
        gender: data.gender,
        ageRange: data.ageRange,
        ward: data.ward,
        phone: data.phone,
        createdAt: serverTimestamp(),
      });

      msg.textContent = "✅ Registration submitted successfully.";
      form.reset();
    } catch (err) {
      msg.textContent = `❌ ${err.message}`;
    }
  });
}

loadActivities();
loadActivityAndRegister();
