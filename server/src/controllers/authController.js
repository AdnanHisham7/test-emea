const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Generates a signed JWT valid for 7 days.
 */
function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

/**
 * Formats user data returned to the frontend (never includes password).
 */
function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

/**
 * Checks whether an email matches the configured ADMIN_EMAIL env var.
 */
function isAdminEmail(email) {
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  return Boolean(adminEmail && email === adminEmail);
}

/**
 * POST /api/auth/signup
 * Registers a new user, enforces optional ALLOWED_EMAIL_DOMAIN, and returns JWT.
 */
async function signup(req, res, next) {
  try {
    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();
    const password = req.body.password;

    // Enforce college email domain if ALLOWED_EMAIL_DOMAIN is configured
    const rawDomain = (process.env.ALLOWED_EMAIL_DOMAIN || '').trim().toLowerCase();
    const allowedDomain = rawDomain.startsWith('@') ? rawDomain.slice(1) : rawDomain;

    if (allowedDomain && !email.endsWith(`@${allowedDomain}`)) {
      return res.status(400).json({
        message: `Sign-ups are restricted to @${allowedDomain} email addresses.`,
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      });
    }

    const role = isAdminEmail(email) ? 'admin' : 'student';
    const user = await User.create({ name, email, password, role });
    const token = signToken(user);

    return res.status(201).json({
      token,
      user: formatUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/login
 * Authenticates a user by email and password and returns a JWT.
 */
async function login(req, res, next) {
  try {
    const email = req.body.email.trim().toLowerCase();
    const password = req.body.password;

    // Explicitly select password since it is hidden by default on User schema
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // If ADMIN_EMAIL was added after user signup, promote seamlessly on login
    if (isAdminEmail(email) && user.role !== 'admin') {
      user.role = 'admin';
      await user.save();
    }

    const token = signToken(user);
    return res.status(200).json({
      token,
      user: formatUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/auth/me
 * Returns the currently logged-in user's profile.
 */
async function getMe(req, res) {
  return res.status(200).json({
    user: formatUser(req.user),
  });
}

module.exports = { signup, login, getMe };
