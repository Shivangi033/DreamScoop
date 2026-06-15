const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const sendToken = require('../utils/sendToken');
const { protect } = require('../middleware/auth');

const router = express.Router();

// ── Validation helpers ─────────────────────────────────────────────────────
const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
];

const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
};

// ── POST /api/auth/register ────────────────────────────────────────────────
router.post('/register', registerValidation, validate, async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Only allow 'user' role on public registration.
    // 'cafe' and 'admin' must be assigned by an existing admin.
    const safeRole = role === 'user' ? 'user' : 'user';

    const user = await User.create({ name, email, password, role: safeRole });
    sendToken(user, 201, res);
  } catch (err) {
    next(err);
  }
});

// ── POST /api/auth/login ───────────────────────────────────────────────────
router.post('/login', loginValidation, validate, async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account has been deactivated.' });
    }

    sendToken(user, 200, res);
  } catch (err) {
    next(err);
  }
});

// ── POST /api/auth/logout ──────────────────────────────────────────────────
router.post('/logout', protect, (req, res) => {
  res.cookie('token', '', { httpOnly: true, expires: new Date(0) });
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
});

// ── GET /api/auth/me ───────────────────────────────────────────────────────
router.get('/me', protect, (req, res) => {
  res.status(200).json({ success: true, user: req.user });
});

module.exports = router;
