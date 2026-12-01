# MVP Features & User Workflows — Campus Lost & Found

## Main End-to-End Flow

```text
+--------------------+     +--------------------+     +--------------------+
|  1. Report Item    | --> | 2. Appears on Board| --> | 3. Owner Finds It  |
|  Student signs in  |     | Listed newest first|     | Searches & filters |
|  & posts Lost/Found|     | with category/loc  |     | by type/loc/keyword|
+--------------------+     +--------------------+     +--------------------+
                                                                 |
                                                                 v
+--------------------+     +--------------------+     +--------------------+
| 6. Hidden Default  | <-- | 5. Marked Resolved | <-- | 4. Contacts Poster |
| Resolved badge on; |     | Poster opens       |     | Opens Item Detail  |
| toggle to view all |     | "My Posts" -> Mark |     | & uses contact info|
+--------------------+     +--------------------+     +--------------------+
```

---

## Feature 1: Sign Up & Log In (JWT + Optional Domain Restriction)

### Description
Students register with name, email, and password. Passwords are hashed with `bcrypt`. Authentication uses JWT tokens. If `ALLOWED_EMAIL_DOMAIN` is set (e.g., `college.edu`), only emails ending with `@college.edu` are allowed to sign up; if empty, any valid email is accepted.

### Step-by-Step Workflow
1. User clicks **Sign Up** in the navigation bar.
2. User enters **Name**, **Email**, and **Password** (minimum 6 characters) and submits.
3. Backend validates the input, checks `ALLOWED_EMAIL_DOMAIN` (if configured), ensures the email is not already registered, hashes the password, and saves the user.
4. Backend returns a signed JWT and basic user info (`id`, `name`, `email`, `role`).
5. Frontend stores the token in `localStorage`, updates auth state, and redirects to the Home Board.
6. Returning users click **Log In**, enter email and password, and receive a JWT.

---

## Feature 2: Post a Lost or Found Item

### Description
Authenticated users can create a listing specifying whether the item is `lost` or `found`, along with title, description, category, location, date, contact info, and an optional image (when Cloudinary is configured).

### Step-by-Step Workflow
1. Logged-in user clicks **Post Item** in the navbar (unauthenticated users are redirected to **Log In**).
2. User selects **Type** (`Lost` or `Found`).
3. User fills in **Title**, **Category** (`ID card`, `electronics`, `books`, `bottle`, `clothing`, `other`), **Location**, **Date**, **Description**, and **Contact Info**.
4. *(Optional)* If Cloudinary is enabled on the backend, the image upload field is visible; user selects an image file, which is uploaded to Cloudinary and returns an `imageUrl`. If Cloudinary keys are missing, the upload field is hidden automatically.
5. User submits the form.
6. Backend validates fields, saves the item linked to `req.user.id`, and returns `201 Created`.
7. User is redirected to the newly created Item Detail page (or Home Board), where the item appears at the top.

---

## Feature 3: Browse, Filter & Search Items

### Description
Anyone (logged in or guest) can browse the board of items sorted newest first, filter by type (`lost`/`found`), category, and location, and search by keyword. Resolved items are hidden by default, with a toggle to show them.

### Step-by-Step Workflow
1. User lands on `/` (Home Board).
2. Frontend fetches `GET /api/items` (defaults to unresolved items, newest first).
3. Items render as responsive cards showing image (or category placeholder), type badge (`Lost` / `Found`), title, category, location, and date.
4. User types a keyword (e.g., `"calculator"`) in the search bar or selects filters (**Type**, **Category**, **Location**).
5. User can toggle **"Show resolved items"** to include returned items (`includeResolved=true`).
6. Frontend re-fetches matching items and displays a clear empty state if no items match.

---

## Feature 4: Item Detail Page

### Description
Displays complete details of a single item, including description, date, location, status, and the poster's contact information so the owner/finder can reach out.

### Step-by-Step Workflow
1. User clicks any item card on the Home Board (or in My Posts).
2. Browser navigates to `/items/:id`.
3. Frontend fetches `GET /api/items/:id`.
4. Page displays full details: image (or placeholder), Lost/Found badge, Resolved badge (if resolved), title, description, category, location, date, posted by name, and **Contact Info** highlighted in a callout box.
5. If the logged-in user is the item owner, **Edit**, **Mark Resolved**, and **Delete** buttons are available. If the logged-in user is an **Admin**, a **Delete** button is available.

---

## Feature 5: "My Posts" Management

### Description
Authenticated users have a dedicated **My Posts** page to view all items they have posted (both active and resolved), edit details, mark items as resolved, or delete posts.

### Step-by-Step Workflow
1. Logged-in user clicks **My Posts** in the navbar.
2. Frontend fetches `GET /api/items/mine` with the JWT header.
3. Page displays all items created by that user, clearly showing `Active` vs. `Resolved` status badges.
4. User can click **Mark as Resolved** -> sends `PATCH /api/items/:id/resolve` -> item receives `Resolved` badge and is hidden from the default Home Board view.
5. User can click **Edit** -> opens an inline/modal edit form -> saves via `PUT /api/items/:id`.
6. User can click **Delete** -> confirms deletion -> sends `DELETE /api/items/:id` and removes the item from the list.

---

## Feature 6: Admin Moderation Role

### Description
An admin account (seeded via `npm run seed` or designated via `ADMIN_EMAIL` env var) has elevated moderation permissions to delete any inappropriate, spam, or duplicate post.

### Step-by-Step Workflow
1. Admin logs in using the admin credentials (e.g., seeded admin or `ADMIN_EMAIL` account).
2. Navbar shows an **Admin** badge next to the user's name.
3. On any Item Detail page (or item card), the Admin sees a **Delete Post (Admin)** button.
4. Clicking **Delete** and confirming sends `DELETE /api/items/:id`.
5. Backend verifies `item.user === req.user.id || req.user.role === 'admin'`, deletes the post, and updates the UI.
