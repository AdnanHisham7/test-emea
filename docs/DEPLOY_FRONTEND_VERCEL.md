# Deploy Frontend to Vercel

This guide explains how to deploy the React + Vite frontend to **Vercel** and connect it to your Render backend.

---

## Step 1: Import the Repository in Vercel

1. Go to [vercel.com](https://vercel.com) and log in with GitHub.
2. Click **Add New...** -> **Project**.
3. Find your `campus-lost-and-found` repository and click **Import**.

---

## Step 2: Configure Build & Root Directory

1. Under **Root Directory**, click **Edit**, select the **`client`** folder, and click **Continue**.
2. Confirm **Framework Preset** is set to **Vite** (Vercel usually detects this automatically).
   - Build Command: `npm run build`
   - Output Directory: `dist`

---

## Step 3: Add `VITE_API_URL` Environment Variable

1. Expand the **Environment Variables** section before clicking Deploy.
2. Add:
   - **Name:** `VITE_API_URL`
   - **Value:** Your Render backend URL **without** a trailing slash, e.g.:
     `https://campus-lost-found-api.onrender.com`
3. Click **Deploy**.

Wait ~1 minute for Vercel to build and give you a live URL such as:
`https://campus-lost-found.vercel.app`

---

## Step 4: Update `CLIENT_URL` on Render (Crucial!)

Now that you have your real Vercel URL, tell your backend to allow CORS requests from it:

1. Open your Render Web Service dashboard (`campus-lost-found-api`).
2. Go to **Environment** in the left sidebar.
3. Edit `CLIENT_URL` and set it to your exact Vercel URL (no trailing slash):
   `https://campus-lost-found.vercel.app`
4. Click **Save Changes**. Render will automatically restart your backend with the new setting.

> **Note:** If you later change `VITE_API_URL` in Vercel, remember to click **Deployments -> ... -> Redeploy** on Vercel because Vite bakes `VITE_*` variables into the frontend bundle at build time!

---

## Troubleshooting Common Issues

### 1. Blank White Page After Deploy
- Open Browser DevTools (`F12`) -> **Console**.
- Check if an error mentions an undefined API URL or build mismatch.
- Verify **Root Directory** on Vercel is `client` and **Framework Preset** is `Vite`.

### 2. `404: NOT_FOUND` When Refreshing `/my-posts` or `/items/123`
- Single-page React apps need a rewrite rule so every URL serves `index.html`.
- Confirm `client/vercel.json` exists in your repo with:
  ```json
  {
    "framework": "vite",
    "buildCommand": "npm run build",
    "outputDirectory": "dist",
    "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
  }
  ```
- Redeploy on Vercel if you added it after the first deploy.

### 3. Build Error: `No Output Directory named "public" found` (`STATIC_BUILD_NO_OUT_DIR`)
- This happens if Vercel's **Framework Preset** is set to **Other** instead of **Vite**, so it looks for `public` instead of `dist`.
- Fix it in two places:
  1. In Vercel **Project Settings -> Build & Deployment**, set **Framework Preset** to **Vite** (and **Output Directory** to `dist`), **or**
  2. Keep `"framework": "vite"` and `"outputDirectory": "dist"` in `client/vercel.json` (already included in this repo) and redeploy.

### 3. CORS Error in Browser Console (`Access-Control-Allow-Origin`)
- Your Render `CLIENT_URL` does not match your Vercel URL.
- Check for typos, `http://` vs `https://`, or an accidental trailing `/` (e.g., use `https://my-app.vercel.app`, **not** `https://my-app.vercel.app/`).
- Save `CLIENT_URL` on Render and wait for the redeploy to finish.

### 4. Wrong API URL / Network Error on Items Page
- Open DevTools -> **Network** tab and inspect a failing request.
- If it is calling `http://localhost:5000/api/items`, `VITE_API_URL` was not set (or was added after the last build).
- Set `VITE_API_URL` to your `https://...onrender.com` URL (without `/api` and without a trailing slash), then trigger a **Redeploy** in Vercel.

### 5. First Page Load Takes 30–50 Seconds
- This is normal on Render's free tier if the backend went to sleep after 15 minutes of inactivity. Wait for the backend cold start to finish and refresh once.
