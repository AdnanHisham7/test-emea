# System Architecture — Campus Lost & Found

## 1. High-Level Architecture Diagram

```text
+------------------+       HTTPS / JSON        +---------------------------+
|                  | ------------------------> |                           |
|  Student Browser |                           |  React + Vite + Tailwind  |
|  (Desktop/Mobile)| <------------------------ |  Hosted on Vercel         |
+------------------+        HTML/JS/CSS        +---------------------------+
                                                             |
                                                             | Axios REST API
                                                             | (VITE_API_URL)
                                                             v
+------------------+     Cloudinary SDK        +---------------------------+
|                  | <-----------------------> |                           |
|    Cloudinary    |   (Optional Image Host)   |  Node.js + Express API    |
|    (Free Tier)   |                           |  Hosted on Render         |
+------------------+                           +---------------------------+
                                                             |
                                                             | Mongoose ODM
                                                             | (MONGO_URI)
                                                             v
                                               +---------------------------+
                                               |                           |
                                               |      MongoDB Atlas        |
                                               |       (Free Tier)         |
                                               +---------------------------+
```

---

## 2. Database Schema (Mongoose)

### `User` Collection (`users`)
| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `_id` | ObjectId | Auto-generated primary key |
| `name` | String | Required, trimmed, 2–80 chars |
| `email` | String | Required, unique, lowercase, trimmed |
| `password` | String | Required, bcrypt-hashed, `select: false` by default |
| `role` | String | Enum: `['student', 'admin']`, default `'student'` |
| `createdAt` | Date | Auto-generated (`timestamps: true`) |
| `updatedAt` | Date | Auto-generated (`timestamps: true`) |

### `Item` Collection (`items`)
| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `_id` | ObjectId | Auto-generated primary key |
| `type` | String | Required, enum: `['lost', 'found']` |
| `title` | String | Required, trimmed, 3–120 chars |
| `description` | String | Required, trimmed, max 2000 chars |
| `category` | String | Required, enum: `['ID card', 'electronics', 'books', 'bottle', 'clothing', 'other']` |
| `location` | String | Required, trimmed, max 120 chars |
| `date` | Date | Required (date item was lost or found) |
| `contactInfo` | String | Required, trimmed, max 200 chars |
| `imageUrl` | String | Optional, default `""` |
| `status` | String | Enum: `['active', 'resolved']`, default `'active'` |
| `user` | ObjectId | Required, ref `'User'` |
| `createdAt` | Date | Auto-generated (`timestamps: true`), indexed descending |
| `updatedAt` | Date | Auto-generated (`timestamps: true`) |

---

## 3. API Endpoints

Base URL: `/api`

### System & Config
| Method | Route | Auth | Request Body | Response Example |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | Public | None | `200 OK`: `{ "status": "ok" }` |
| `GET` | `/api/config` | Public | None | `200 OK`: `{ "imageUploadEnabled": false, "allowedEmailDomain": "" }` |

### Authentication (`/api/auth`)
| Method | Route | Auth | Request Body | Response Example |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/signup` | Public | `{ "name": "Aarav", "email": "aarav@college.edu", "password": "password123" }` | `201 Created`: `{ "token": "<jwt>", "user": { "id": "...", "name": "Aarav", "email": "aarav@college.edu", "role": "student" } }` |
| `POST` | `/api/auth/login` | Public | `{ "email": "aarav@college.edu", "password": "password123" }` | `200 OK`: `{ "token": "<jwt>", "user": { "id": "...", "name": "Aarav", "email": "aarav@college.edu", "role": "student" } }` |
| `GET` | `/api/auth/me` | Bearer JWT | None | `200 OK`: `{ "user": { "id": "...", "name": "Aarav", "email": "aarav@college.edu", "role": "student" } }` |

### Items (`/api/items`)
| Method | Route | Auth | Request Body / Query | Response Example |
| --- | --- | --- | --- | --- |
| `GET` | `/api/items` | Public | Query: `type`, `category`, `location`, `search`, `includeResolved` (`"true"`/`"false"`) | `200 OK`: `{ "items": [ { "_id": "...", "type": "lost", "title": "Casio Calculator", ... } ] }` |
| `GET` | `/api/items/mine` | Bearer JWT | None | `200 OK`: `{ "items": [ ... ] }` |
| `GET` | `/api/items/:id` | Public | None | `200 OK`: `{ "item": { "_id": "...", "title": "Casio Calculator", "user": { "_id": "...", "name": "Aarav" }, ... } }` |
| `POST` | `/api/items` | Bearer JWT | `{ "type": "lost", "title": "Casio Calculator", "description": "...", "category": "electronics", "location": "Library", "date": "2026-12-01", "contactInfo": "9876543210", "imageUrl": "" }` | `201 Created`: `{ "item": { ... } }` |
| `PUT` | `/api/items/:id` | Bearer JWT (Owner only) | Any editable fields (`type`, `title`, `description`, `category`, `location`, `date`, `contactInfo`, `imageUrl`, `status`) | `200 OK`: `{ "item": { ... } }` |
| `PATCH` | `/api/items/:id/resolve` | Bearer JWT (Owner only) | Optional `{ "status": "resolved" }` (defaults to toggling or setting `'resolved'`) | `200 OK`: `{ "item": { ..., "status": "resolved" } }` |
| `DELETE` | `/api/items/:id` | Bearer JWT (Owner or Admin) | None | `200 OK`: `{ "message": "Item deleted successfully" }` |

### Image Upload (`/api/upload`)
| Method | Route | Auth | Request Body | Response Example |
| --- | --- | --- | --- | --- |
| `POST` | `/api/upload` | Bearer JWT | `multipart/form-data` with field `image` | `200 OK`: `{ "imageUrl": "https://res.cloudinary.com/..." }` (or `503` if Cloudinary is not configured) |

---

## 4. Folder Structure

```text
campus-lost-and-found/
├── .gitignore
├── README.md
├── docs/
│   ├── ICP.md
│   ├── FEATURES.md
│   ├── ARCHITECTURE.md
│   ├── DECISIONS.md
│   ├── GITHUB_SETUP.md
│   ├── DEPLOY_BACKEND_RENDER.md
│   └── DEPLOY_FRONTEND_VERCEL.md
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vercel.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── api/
│       │   └── axios.js
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── ItemCard.jsx
│       │   ├── ItemForm.jsx
│       │   ├── ProtectedRoute.jsx
│       │   └── StatusBadge.jsx
│       └── pages/
│           ├── HomePage.jsx
│           ├── ItemDetailPage.jsx
│           ├── PostItemPage.jsx
│           ├── MyPostsPage.jsx
│           ├── LoginPage.jsx
│           ├── SignupPage.jsx
│           └── NotFoundPage.jsx
└── server/
    ├── .env.example
    ├── package.json
    ├── server.js
    ├── src/
    │   ├── app.js
    │   ├── config/
    │   │   ├── db.js
    │   │   └── cloudinary.js
    │   ├── models/
    │   │   ├── User.js
    │   │   └── Item.js
    │   ├── middleware/
    │   │   ├── auth.js
    │   │   ├── validate.js
    │   │   └── errorHandler.js
    │   ├── controllers/
    │   │   ├── authController.js
    │   │   ├── itemController.js
    │   │   └── uploadController.js
    │   ├── routes/
    │   │   ├── authRoutes.js
    │   │   ├── itemRoutes.js
    │   │   └── uploadRoutes.js
    │   └── seed.js
    └── tests/
        └── api.test.js
```

---

## 5. Environment Variables

### Backend (`/server/.env`)
| Variable | Required | Description | Example |
| --- | --- | --- | --- |
| `PORT` | No | Port for Express server (Render sets automatically) | `5000` |
| `MONGO_URI` | Yes | MongoDB Atlas or local MongoDB connection string | `mongodb://127.0.0.1:27017/campus_lost_found` |
| `JWT_SECRET` | Yes | Secret key used to sign JWT tokens | `replace_with_a_long_random_secret` |
| `CLIENT_URL` | Yes | Allowed CORS origin for the frontend | `http://localhost:5173` |
| `ALLOWED_EMAIL_DOMAIN` | No | Optional college email domain restriction (empty = allow any) | `college.edu` |
| `ADMIN_EMAIL` | No | Email automatically assigned the `admin` role on signup/seed | `admin@college.edu` |
| `CLOUDINARY_CLOUD_NAME` | No | Cloudinary cloud name (leave blank to disable uploads) | `` |
| `CLOUDINARY_API_KEY` | No | Cloudinary API key | `` |
| `CLOUDINARY_API_SECRET` | No | Cloudinary API secret | `` |

### Frontend (`/client/.env`)
| Variable | Required | Description | Example |
| --- | --- | --- | --- |
| `VITE_API_URL` | Yes | Base URL of the Express backend API | `http://localhost:5000` |
