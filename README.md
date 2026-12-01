# Campus Lost & Found

A clean, mobile-friendly full-stack web app for college students to report lost items, post found items, search/filter campus listings, and mark items as resolved—replacing buried WhatsApp group messages with one central campus board.

---

## Screenshots

> *(Replace these placeholders with screenshots of your live app once deployed)*

- **Home Board (Browse & Filter):** `docs/screenshots/home-board.png` *(placeholder)*
- **Item Detail & Contact Box:** `docs/screenshots/item-detail.png` *(placeholder)*
- **My Posts Management:** `docs/screenshots/my-posts.png` *(placeholder)*

---

## Features (MVP)

- **Student Accounts (JWT + bcrypt):** Sign up and log in with optional college email domain restriction (`ALLOWED_EMAIL_DOMAIN`).
- **Post Lost & Found Items:** Report items with type, title, category (`ID card`, `electronics`, `books`, `bottle`, `clothing`, `other`), campus location, date, description, contact info, and optional image (automatically hidden when Cloudinary keys are not configured).
- **Browse, Filter & Search:** Newest-first card board with filters for Lost/Found, category, location, and keyword search.
- **Item Detail Page:** Full item info and highlighted poster contact box.
- **My Posts:** Edit details, delete posts, or mark items as **Resolved** (resolved items show a badge and are hidden from the default Home Board unless toggled).
- **Admin Role:** Designated via `npm run seed` or `ADMIN_EMAIL` env var to moderate and delete any post.

---

## Tech Stack

- **Frontend:** React + Vite, React Router, Tailwind CSS, Axios
- **Backend:** Node.js, Express, Mongoose, JWT, bcrypt, cors, dotenv, express-validator
- **Database:** MongoDB / MongoDB Atlas
- **Image Hosting:** Cloudinary *(optional — app works cleanly without it)*

---

## Local Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a free [MongoDB Atlas](https://www.mongodb.com/atlas) URI

### 1. Clone & Configure Backend
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env` if needed (set `MONGO_URI` and `JWT_SECRET`), then seed sample data and start the server:
```bash
npm run seed
npm run dev
```
The API will run at `http://localhost:5000` (check `http://localhost:5000/api/health`).

**Seeded Demo Accounts:**
- **Admin:** `admin@campus.edu` / `admin123`
- **Student:** `aarav@campus.edu` / `student123`

### 2. Configure & Run Frontend
Open a second terminal:
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173` in your browser.

### 3. Run Backend Tests
```bash
cd server
npm test
```

---

## Environment Variables

### Backend (`server/.env`)
| Variable | Required | Description | Example |
| --- | --- | --- | --- |
| `PORT` | No | Server port | `5000` |
| `MONGO_URI` | Yes | MongoDB connection string | `mongodb://127.0.0.1:27017/campus_lost_found` |
| `JWT_SECRET` | Yes | Secret for signing JWTs | `long_random_secret` |
| `CLIENT_URL` | Yes | Allowed frontend origin (CORS) | `http://localhost:5173` |
| `ALLOWED_EMAIL_DOMAIN` | No | Restrict signups to a college domain | `college.edu` |
| `ADMIN_EMAIL` | No | Email automatically assigned admin role | `admin@campus.edu` |
| `CLOUDINARY_CLOUD_NAME` | No | Cloudinary cloud name (optional) | `` |
| `CLOUDINARY_API_KEY` | No | Cloudinary API key (optional) | `` |
| `CLOUDINARY_API_SECRET` | No | Cloudinary API secret (optional) | `` |

### Frontend (`client/.env`)
| Variable | Required | Description | Example |
| --- | --- | --- | --- |
| `VITE_API_URL` | Yes | Backend API base URL | `http://localhost:5000` |

---

## Documentation & Guides

- [Ideal Customer Profile (ICP)](./docs/ICP.md)
- [Features & User Workflows](./docs/FEATURES.md)
- [System Architecture & API Reference](./docs/ARCHITECTURE.md)
- [Design Decisions](./docs/DECISIONS.md)
- [GitHub Setup Guide](./docs/GITHUB_SETUP.md)
- [Deploy Backend to Render + MongoDB Atlas](./docs/DEPLOY_BACKEND_RENDER.md)
- [Deploy Frontend to Vercel](./docs/DEPLOY_FRONTEND_VERCEL.md)

---

## Clone-to-Live Deployment Checklist

- [ ] Clone the repo and install dependencies in `server/` and `client/`.
- [ ] Copy `server/.env.example` -> `server/.env` and `client/.env.example` -> `client/.env`.
- [ ] Run `npm run seed` and `npm test` in `server/` to verify everything works locally.
- [ ] Push code to a new GitHub repository ([GitHub Setup Guide](./docs/GITHUB_SETUP.md)).
- [ ] Create a free MongoDB Atlas cluster and whitelist `0.0.0.0/0` ([Backend Deploy Guide](./docs/DEPLOY_BACKEND_RENDER.md)).
- [ ] Deploy `server/` on Render and verify `https://<render-url>/api/health` returns `{"status":"ok"}`.
- [ ] Deploy `client/` on Vercel with `VITE_API_URL=https://<render-url>` ([Frontend Deploy Guide](./docs/DEPLOY_FRONTEND_VERCEL.md)).
- [ ] Update `CLIENT_URL` on Render to your live Vercel URL (`https://<vercel-url>`).
- [ ] Open your live Vercel URL, create an account, post a test item, and share the link with campus!

---

## 3 Optional Future Features

1. **Email Notifications:** Send an automated email to the poster when someone clicks "I found/claim this item" (via Resend or Nodemailer).
2. **Campus Building Tags & Security Desk Drop-off Status:** Track whether a found item is currently with the finder or has been handed over to the Campus Security Desk.
3. **Expiring Posts & Monthly Cleanup:** Automatically archive unclaimed listings older than 60 days so the board stays fresh each semester.
