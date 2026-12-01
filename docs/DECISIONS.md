# Design Decisions — Campus Lost & Found

Whenever a requirement had minor ambiguity, the simplest, cleanest option for a beginner-friendly MVP was chosen and recorded here.

1. **Image Upload Strategy (Optional Cloudinary):**
   - **Decision:** Provide a dedicated `POST /api/upload` endpoint (using `multer` memory storage + `cloudinary` v2) and a public `GET /api/config` endpoint returning `{ imageUploadEnabled: boolean }`.
   - **Why:** Keeping `POST /api/items` as clean JSON makes form handling, `express-validator` validation, and automated API tests simple and consistent. When Cloudinary credentials are missing, `imageUploadEnabled` is `false`, the frontend hides the file input, and cards/detail pages render a clean category-specific placeholder icon/banner.

2. **Admin Role Assignment:**
   - **Decision:** Both the seed script (`npm run seed`) and `ADMIN_EMAIL` environment variable are supported. When a user signs up or logs in with an email matching `ADMIN_EMAIL` (case-insensitive), their role is set to `'admin'`.
   - **Why:** Beginners can either use the seeded admin account locally or configure `ADMIN_EMAIL` in Render/Atlas without running database commands in production.

3. **Resolved Item Behavior:**
   - **Decision:** Items have a `status` field (`'active'` | `'resolved'`). The default `GET /api/items` hides `'resolved'` items unless `includeResolved=true` is passed. On **My Posts**, both `'active'` and `'resolved'` items are always shown so owners can track or reopen them.
   - **Why:** Keeps the public board focused on open lost/found items while still letting users audit resolved cases.

4. **Item Editing Permissions:**
   - **Decision:** Only the item's owner can edit or mark an item as resolved (`PUT /api/items/:id`, `PATCH /api/items/:id/resolve`), while both the owner and an `admin` can delete an item (`DELETE /api/items/:id`).
   - **Why:** Matches the MVP specification ("My Posts: edit, delete, or mark resolved" and "Admin role who can delete any post").

5. **Location Filtering:**
   - **Decision:** The Post/Edit form uses common campus location presets (with an "Other" custom text option), while the backend stores `location` as a string and filters with case-insensitive partial matching (`$regex`).
   - **Why:** Gives students quick dropdown options for common campus places while still allowing specific room names (e.g., `"Library 2nd Floor"`) to match a `"Library"` filter.

6. **Testing Setup:**
   - **Decision:** Use Jest + Supertest against a dedicated test MongoDB database (`MONGO_URI_TEST` or `mongodb://127.0.0.1:27017/campus_lost_found_test`) and separate `app.js` from `server.js` so tests do not bind a live port or wipe development data.
   - **Why:** Avoids heavy binary downloads (like `mongodb-memory-server`) while keeping tests fast, isolated, and beginner-readable.

7. **CommonJS (`require`) in Backend & ESM in Frontend:**
   - **Decision:** Backend uses standard Node CommonJS (`require`/`module.exports`); Frontend uses standard Vite ESM (`import`/`export`).
   - **Why:** CommonJS works smoothly with Express, Mongoose, and Jest out of the box without extra Babel or experimental ESM flags.
