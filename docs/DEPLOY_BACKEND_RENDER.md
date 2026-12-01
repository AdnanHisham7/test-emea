# Deploy Backend to Render + MongoDB Atlas

This guide explains how to host your MongoDB database on **MongoDB Atlas** (free tier) and your Express API on **Render** (free tier).

---

## Part 1: Create a Free MongoDB Atlas Cluster

1. Go to [mongodb.com/atlas](https://www.mongodb.com/cloud/atlas/register) and sign up / log in.
2. Click **Build a Database** (or **+ Create**).
3. Select the **M0 FREE** tier, choose a region close to you (and close to your Render region), and click **Create Deployment**.
4. **Create a Database User:**
   - Enter a username (e.g., `campusadmin`) and generate a strong password (avoid special characters like `@` or `/` in the password, or URL-encode them).
   - Click **Create Database User**.
5. **Allow Network Access (`0.0.0.0/0`):**
   - Go to **Security -> Network Access** in the left sidebar.
   - Click **+ Add IP Address**.
   - Click **Allow Access from Anywhere** (this fills in `0.0.0.0/0`), then click **Confirm**.
   - *(Render uses dynamic IP addresses, so `0.0.0.0/0` is required for Render to connect.)*
6. **Copy Your Connection String:**
   - Go to **Database -> Connect -> Drivers**.
   - Copy the connection string. It looks like:
     `mongodb+srv://campusadmin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
   - Replace `<password>` with your actual database user password and add the database name `campus_lost_found` right before `?`:
     `mongodb+srv://campusadmin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/campus_lost_found?retryWrites=true&w=majority`

---

## Part 2: Deploy the Express Server on Render

1. Go to [dashboard.render.com](https://dashboard.render.com) and sign in with GitHub.
2. Click **New +** -> **Web Service**.
3. Select your `campus-lost-and-found` repository and click **Connect**.
4. Fill in the service settings carefully:
   - **Name:** `campus-lost-found-api`
   - **Root Directory:** `server`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
5. Scroll down to **Environment Variables** and click **Add Environment Variable** for each:

   | Key | Value |
   | --- | --- |
   | `MONGO_URI` | Your MongoDB Atlas connection string from Part 1 |
   | `JWT_SECRET` | A long random string (e.g., 32+ random characters) |
   | `CLIENT_URL` | `http://localhost:5173` *(update this to your Vercel URL after deploying the frontend!)* |
   | `ADMIN_EMAIL` | Your email address (e.g., `admin@college.edu`) so your account gets Admin rights |
   | `ALLOWED_EMAIL_DOMAIN` | Optional (e.g., `college.edu`), or leave blank to allow any email |
   | `CLOUDINARY_CLOUD_NAME` | *(Optional)* Your Cloudinary cloud name |
   | `CLOUDINARY_API_KEY` | *(Optional)* Your Cloudinary API key |
   | `CLOUDINARY_API_SECRET` | *(Optional)* Your Cloudinary API secret |

6. Click **Create Web Service**.

---

## Part 3: Verify `/api/health`

1. Wait 1–3 minutes for the build and deploy to finish.
2. Copy your Render service URL from the top left (e.g., `https://campus-lost-found-api.onrender.com`).
3. Open `https://YOUR-RENDER-URL.onrender.com/api/health` in your browser.
4. You should see:
   ```json
   { "status": "ok" }
   ```
5. *(Optional)* To populate your Atlas database with sample items from your computer, temporarily put your Atlas `MONGO_URI` in `server/.env` and run `npm run seed` inside `/server` once (then restore your local `MONGO_URI`).

---

## Understanding Free-Tier Cold Starts & Reading Logs

- **Cold Starts:** On Render's free tier, the server automatically goes to sleep after **15 minutes of inactivity**. The very next request after it sleeps will take **30–50 seconds** to wake up. Subsequent requests will be fast!
- **How to Read Logs:**
  1. Open your service in the Render Dashboard.
  2. Click **Logs** in the left sidebar.
  3. Look for `"Connected to MongoDB"` and `"Server running on..."` to confirm startup succeeded.
  4. If a deploy fails or returns `500` errors, the red error stack trace in **Logs** will tell you whether `MONGO_URI`, `JWT_SECRET`, or CORS (`CLIENT_URL`) is misconfigured.
