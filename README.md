# Ikorodu YSA Activities & Registration (Firebase)

## What this project does
- Users create accounts (Email/Password)
- Email verification is required before access
- Logged-in users can view activities and register
- Each user can register only once per activity
- Admins can create activities, view all registrations, export CSV

---

## Step-by-step: Firebase setup

### 1) Create Firebase project
- Go to Firebase Console → Add project

### 2) Create a Web App
- Project Overview → </> (Web) → Register app
- Copy the config and paste it into:
  `js/firebase.js`

### 3) Enable Authentication
- Build → Authentication → Get started
- Sign-in method → enable **Email/Password**

### 4) Create Firestore
- Build → Firestore Database → Create database
- Start in Production mode

### 5) Paste Firestore rules
- Firestore → Rules
- Paste contents of `firestore.rules.txt` → Publish

### 6) Make yourself admin
- Authentication → Users → copy your UID
- Firestore → Start collection `admins`
- Document ID = your UID
- Add field `role` = "admin" (string)

---

## Step-by-step: Run locally (Windows)

### Option A: VS Code Live Server
1. Install extension **Live Server**
2. Open the project folder in VS Code
3. Right-click `index.html` → **Open with Live Server**

### Option B: Python server (no extensions)
1. Open terminal in the project folder
2. Run:
   python -m http.server 5500
3. Open:
   http://localhost:5500/index.html

> Important: don't open HTML files by double-clicking them (file://).
> Firebase modules need http/https.

---

## Usage flow
1. Open index.html
2. Create account → Verify email (check inbox/spam)
3. Login
4. Admin creates activities (Admin page)
5. Users register (Activity page)
6. Users view their registrations (My Registrations page)
