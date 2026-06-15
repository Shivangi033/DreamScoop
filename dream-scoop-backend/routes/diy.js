const express = require('express');
const DIYItem = require('../models/DIYItem');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// ── POST /api/diy ──────────────────────────────────────────────────────────
// Save a user's DIY creation
router.post('/', protect, authorize('user'), async (req, res, next) => {
  try {
    const { title, baseType, composition, estimatedPrice } = req.body;
    const diyItem = await DIYItem.create({
      user: req.user._id,
      title,
      baseType,
      composition,
      estimatedPrice,
    });
    res.status(201).json({ success: true, diyItem });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/diy/my ────────────────────────────────────────────────────────
// User's previous DIY picks
router.get('/my', protect, authorize('user'), async (req, res, next) => {
  try {
    const items = await DIYItem.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: items.length, items });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/diy/:id ───────────────────────────────────────────────────────
router.get('/:id', protect, async (req, res, next) => {
  try {
    const item = await DIYItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'DIY item not found.' });
    if (req.user.role === 'user' && item.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    res.status(200).json({ success: true, item });
  } catch (err) {
    next(err);
  }
});

// ── PUT /api/diy/:id ───────────────────────────────────────────────────────
router.put('/:id', protect, authorize('user'), async (req, res, next) => {
  try {
    const item = await DIYItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'DIY item not found.' });
    if (item.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    Object.assign(item, req.body);
    await item.save();
    res.status(200).json({ success: true, item });
  } catch (err) {
    next(err);
  }
});

// ── DELETE /api/diy/:id ────────────────────────────────────────────────────
router.delete('/:id', protect, authorize('user'), async (req, res, next) => {
  try {
    const item = await DIYItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'DIY item not found.' });
    if (item.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    await item.deleteOne();
    res.status(200).json({ success: true, message: 'DIY item deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
