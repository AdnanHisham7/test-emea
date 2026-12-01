# GitHub Setup Guide (For Beginners)

This guide walks you through installing Git, putting your **Campus Lost & Found** project on GitHub, and using Git day-to-day.

---

## 1. Install Git

1. **Windows:** Download Git from [git-scm.com/downloads](https://git-scm.com/downloads) and run the installer (keep the default options).
   - **Mac:** Open Terminal and run `git --version` (macOS will prompt you to install Command Line Tools if needed).
2. Verify installation in your terminal:
   ```bash
   git --version
   ```
3. Set your name and email once (use the email linked to your GitHub account):
   ```bash
   git config --global user.name "Your Name"
   git config --global user.email "you@example.com"
   ```

---

## 2. Create a Repository on GitHub

1. Log in to [github.com](https://github.com) and click the **+** icon (top right) -> **New repository**.
2. Name it `campus-lost-and-found`.
3. Choose **Public** (or Private).
4. **Do NOT** check "Add a README file" or ".gitignore" (your project already has them).
5. Click **Create repository**.
6. Copy the HTTPS repository URL shown on the next page, e.g.:
   `https://github.com/YOUR_USERNAME/campus-lost-and-found.git`

---

## 3. Initialize, First Commit, and Push

Open your terminal in the project root folder (`campus-lost-and-found`) and run:

```bash
# 1. Initialize Git in this folder
git init

# 2. Check which files will be tracked (make sure .env is NOT listed!)
git status

# 3. Stage all files
git add .

# 4. Create your first commit
git commit -m "Initial commit: Campus Lost & Found MVP"

# 5. Rename the default branch to main
git branch -M main

# 6. Connect to your GitHub repository (replace with YOUR URL)
git remote add origin https://github.com/YOUR_USERNAME/campus-lost-and-found.git

# 7. Push your code to GitHub
git push -u origin main
```

Refresh your GitHub page in the browser — you should see `/client`, `/server`, `/docs`, and `README.md`!

> **Important:** Make sure `server/.env` and `client/.env` do **not** appear on GitHub. Only `.env.example` files should be committed.

---

## 4. Daily Git Workflow (Add -> Commit -> Push)

Whenever you edit code and want to save your progress to GitHub:

```bash
# Check what changed
git status

# Stage all changes
git add .

# Commit with a short, clear message
git commit -m "Describe what you changed"

# Push to GitHub
git push
```

---

## 5. Simple Branching (Optional, Good Habit!)

When working on a new feature without breaking `main`:

```bash
# Create and switch to a new branch
git checkout -b feature/add-campus-map

# Make your edits, then stage and commit
git add .
git commit -m "Add campus building filter"

# Push the branch to GitHub
git push -u origin feature/add-campus-map
```

When you're ready to merge it back into `main`:
1. Either open a **Pull Request** on GitHub and click **Merge pull request**, OR
2. Run locally:
   ```bash
   git checkout main
   git merge feature/add-campus-map
   git push
   ```
