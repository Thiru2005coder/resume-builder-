# ResumeForge — Full Stack Setup Guide

This guide turns your frontend-only ResumeForge app into a full app with:

- **Frontend** — your existing `index.html`, `style.css`, `app.js` (unchanged in behavior, just sends data to a backend now)
- **Backend** — Node.js + Express, hosted free on **Render**
- **Database** — **MongoDB Atlas** (free tier) — every resume submission is saved here
- **Email** — every time someone clicks "Download PDF", the resume data is emailed to:
  **`25r11a05kl@gcet.edu.in`**

Follow the steps **in order**. Each step tells you exactly what to click.

---

## 📁 Project Structure

```
project/
├── backend/
│   ├── models/
│   │   └── ResumeSubmission.js   # MongoDB schema
│   ├── utils/
│   │   └── mailer.js             # Builds & sends the email
│   ├── server.js                 # Main Express app
│   ├── package.json
│   ├── .env.example              # Template — copy to .env
│   └── .gitignore
└── frontend/
    ├── index.html
    ├── style.css
    └── app.js                    # Sends data to backend on download
```

---

## STEP 1 — Get the backend running locally first

1. Install **Node.js** (v18+) from https://nodejs.org if you don't have it.
2. Open a terminal in the `backend/` folder.
3. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
4. Copy the env template:
   ```bash
   cp .env.example .env
   ```
   You'll fill in `.env` in Steps 2 and 3 below.

---

## STEP 2 — Create your free MongoDB Atlas database

1. Go to https://www.mongodb.com/cloud/atlas/register and create a free account.
2. Click **"Build a Database"** → choose the **M0 Free** tier → pick any cloud provider/region close to you → click **Create**.
3. **Create a database user:**
   - You'll be prompted for a username and password — set them (e.g. `resumeforge_user` / a strong password).
   - **Save these somewhere** — you'll need them in a moment.
4. **Allow network access:**
   - Go to **Network Access** (left sidebar) → **Add IP Address**.
   - Click **"Allow Access from Anywhere"** (`0.0.0.0/0`) — simplest for a free-tier project. Click **Confirm**.
5. **Get your connection string:**
   - Go to **Database** (left sidebar) → click **Connect** on your cluster.
   - Choose **"Drivers"** → select **Node.js**.
   - Copy the connection string. It looks like:
     ```
     mongodb+srv://resumeforge_user:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
     ```
6. **Edit your `.env` file** in `backend/`:
   - Paste the string into `MONGODB_URI`.
   - Replace `<password>` with your actual database user password.
   - Add a database name before the `?` — e.g. `.../resumeforge?retryWrites=true...`

   Final result should look like:
   ```
   MONGODB_URI=mongodb+srv://resumeforge_user:YourPassword123@cluster0.xxxxx.mongodb.net/resumeforge?retryWrites=true&w=majority
   ```

---

## STEP 3 — Set up the email sender (Gmail App Password)

You need a Gmail account that will **send** the emails (the `25r11a05kl@gcet.edu.in` address only **receives** them — it needs no setup).

1. Use an existing Gmail account, or create a new one for this project.
2. Turn on **2-Step Verification** (required for App Passwords):
   - Go to https://myaccount.google.com/security → **2-Step Verification** → follow the prompts.
3. Generate an **App Password**:
   - Go to https://myaccount.google.com/apppasswords
   - Sign in if asked.
   - Under "App name", type `ResumeForge` → click **Create**.
   - Google shows you a **16-character password** (e.g. `abcd efgh ijkl mnop`). Copy it (remove spaces).
4. **Edit your `.env` file**:
   ```
   EMAIL_USER=your.sender.email@gmail.com
   EMAIL_PASS=abcdefghijklmnop
   NOTIFY_EMAIL=25r11a05kl@gcet.edu.in
   ```
   > `NOTIFY_EMAIL` is already set to the correct address — leave it as is.

---

## STEP 4 — Test the backend locally

1. From the `backend/` folder, run:
   ```bash
   npm start
   ```
2. You should see:
   ```
   ✅ MongoDB connected
   🚀 Server running on port 5000
   ```
3. Open a browser to `http://localhost:5000` — you should see:
   ```json
   { "status": "ok", "service": "ResumeForge backend" }
   ```
4. Test the email + database with this command in a **new terminal**:
   ```bash
   curl -X POST http://localhost:5000/api/submit-resume \
     -H "Content-Type: application/json" \
     -d '{"firstName":"Test","lastName":"User","email":"test@example.com","summary":"Testing the backend."}'
   ```
5. Check:
   - The terminal running `npm start` should NOT show errors.
   - The inbox for `25r11a05kl@gcet.edu.in` should receive an email titled **"New Resume Submission — Test User"** within a few seconds.
   - In MongoDB Atlas, go to **Database → Browse Collections** → you should see a `resumesubmissions` collection with your test entry.

If all three of those work, your backend is fully functional. 🎉

---

## STEP 5 — Deploy the backend to Render (free hosting)

1. Push the `backend/` folder to a **GitHub repository** (Render deploys from GitHub).
   ```bash
   cd backend
   git init
   git add .
   git commit -m "Initial backend commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/resumeforge-backend.git
   git push -u origin main
   ```
   > Your `.env` file is excluded automatically via `.gitignore` — never commit real secrets to GitHub.

2. Go to https://render.com → sign up / log in (you can use GitHub to sign in).
3. Click **New** → **Web Service**.
4. Connect your GitHub repo (`resumeforge-backend`).
5. Configure:
   - **Name:** `resumeforge-backend` (or anything you like)
   - **Region:** closest to you
   - **Branch:** `main`
   - **Root Directory:** leave blank (or `backend` if you pushed the whole project, not just the backend folder)
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** **Free**
6. Under **Environment Variables**, click **Add Environment Variable** and add each one from your `.env` file:
   | Key | Value |
   |---|---|
   | `MONGODB_URI` | (your full connection string) |
   | `EMAIL_USER` | your sender Gmail |
   | `EMAIL_PASS` | your 16-char app password |
   | `NOTIFY_EMAIL` | `25r11a05kl@gcet.edu.in` |
   | `FRONTEND_URL` | `*` (tighten later — see Step 7) |
7. Click **Create Web Service**. Render will install dependencies and start your server — this takes 1–3 minutes.
8. Once deployed, Render gives you a public URL like:
   ```
   https://resumeforge-backend.onrender.com
   ```
   Copy this — you need it in the next step.

   > ⚠️ **Free tier note:** Render's free web services "sleep" after 15 minutes of no traffic and take ~30–50 seconds to wake up on the next request. This is normal for free hosting — the first submission after inactivity will just be slightly delayed.

---

## STEP 6 — Connect the frontend to your live backend

1. Open `frontend/app.js`.
2. Find this line near the top:
   ```js
   const BACKEND_URL = "https://YOUR-RENDER-APP-NAME.onrender.com";
   ```
3. Replace it with your actual Render URL from Step 5, e.g.:
   ```js
   const BACKEND_URL = "https://resumeforge-backend.onrender.com";
   ```
4. Save the file.

That's it on the frontend side — no other code changes are needed. Every time a user clicks **"⬇ Download PDF"**, the app now also silently sends their resume data to your backend, which saves it to MongoDB and emails it to `25r11a05kl@gcet.edu.in`.

---

## STEP 7 — Host the frontend on Chrome / the web (so anyone can use it)

You have two good free options. **GitHub Pages** is simplest:

### Option A: GitHub Pages
1. Push the `frontend/` folder to a new GitHub repo (e.g. `resumeforge-frontend`).
2. In that repo on GitHub: **Settings** → **Pages**.
3. Under **Source**, choose **Deploy from a branch** → branch `main` → folder `/ (root)` → **Save**.
4. After ~1 minute, GitHub gives you a live URL like:
   ```
   https://YOUR_USERNAME.github.io/resumeforge-frontend/
   ```
5. Open that URL in **Chrome** — your resume builder is now live on the internet, and every download triggers the backend.

### Option B: Just open it locally in Chrome
- You can simply double-click `index.html` to open it in Chrome directly from your computer — no hosting needed for personal/testing use. The backend call will still work since it's calling your Render URL.

### 🔒 Lock down CORS (recommended once you know your frontend URL)
Go back to Render → your service → **Environment** → update:
```
FRONTEND_URL=https://YOUR_USERNAME.github.io
```
Then click **Manual Deploy → Deploy latest commit** to restart the backend with the updated setting. This ensures only your site can call your backend.

---

## STEP 8 — Final test end-to-end

1. Open your live frontend URL (or local `index.html`) in Chrome.
2. Fill in a few resume fields (name, email, a skill, etc).
3. Click **⬇ Download PDF**.
4. Confirm:
   - The print dialog opens as before (unchanged behavior).
   - A new document appears in MongoDB Atlas under **Browse Collections**.
   - An email arrives at `25r11a05kl@gcet.edu.in` with the resume data.

---

## How it all works together (architecture)

```
┌──────────────┐        POST /api/submit-resume        ┌────────────────────┐
│   Frontend   │ ─────────────────────────────────────▶ │  Backend (Render)  │
│ (Chrome /    │   { firstName, email, experience... }  │  Express + Node.js │
│  GitHub Pages)│                                        └─────────┬──────────┘
└──────────────┘                                                   │
                                                       ┌────────────┴─────────────┐
                                                       ▼                          ▼
                                          ┌─────────────────────┐     ┌────────────────────┐
                                          │   MongoDB Atlas      │     │  Gmail (Nodemailer) │
                                          │ (saves submission)   │     │  → 25r11a05kl@      │
                                          └─────────────────────┘     │     gcet.edu.in      │
                                                                       └────────────────────┘
```

- The click on **Download PDF** does two things at once: opens the normal print dialog (unchanged) **and** silently calls your backend.
- The backend saves the full resume JSON as one MongoDB document, then formats and emails it via Gmail.
- If the backend or internet is unreachable, the PDF download still works fine — only the email/database step is skipped (logged to the browser console, not shown to the user).

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `MongoDB connection error` in Render logs | Double check `MONGODB_URI` — password must NOT contain unencoded special characters like `@`. Re-check Network Access allows `0.0.0.0/0`. |
| Email never arrives | Confirm `EMAIL_PASS` is the 16-character **App Password**, not your regular Gmail password. Check Gmail's "Sent" folder on the sender account. Check spam folder on the receiving end. |
| Browser console shows `Failed to fetch` | Your Render service may be asleep (free tier) — wait ~40s and try again. Also confirm `BACKEND_URL` in `app.js` exactly matches your Render URL (no trailing slash). |
| CORS error in console | Set `FRONTEND_URL` in Render's environment variables to your exact frontend URL, then redeploy. |
| Works locally but not after deploying | Make sure you added all 4 environment variables in Render — local `.env` files are never uploaded. |

---

## Going further (optional)

- Add a `GET /api/submissions` admin view (already included) — protect it with a password before sharing publicly.
- Switch the free Render tier to a paid one if you want the backend to stay awake all the time.
- Add rate limiting (`express-rate-limit`) so the form can't be spammed.
