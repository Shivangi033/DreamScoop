const express = require('express');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// ── GET /api/products ──────────────────────────────────────────────────────
// Public — anyone can browse products
router.get('/', async (req, res, next) => {
  try {
    const { category, available, bestSeller } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (available === 'true') filter.isAvailable = true;
    if (bestSeller === 'true') filter.isBestSeller = true;

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: products.length, products });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/products/:id ──────────────────────────────────────────────────
router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.status(200).json({ success: true, product });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/products ─────────────────────────────────────────────────────
// Admin only
router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, product });
  } catch (err) {
    next(err);
  }
});

// ── PUT /api/products/:id ──────────────────────────────────────────────────
// Admin only
router.put('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.status(200).json({ success: true, product });
  } catch (err) {
    next(err);
  }
});

// ── PATCH /api/products/:id/availability ──────────────────────────────────
// Cafe or Admin — toggle item availability
router.patch('/:id/availability', protect, authorize('cafe', 'admin'), async (req, res, next) => {
  try {
    const { isAvailable } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isAvailable },
      { new: true }
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.status(200).json({ success: true, product });
  } catch (err) {
    next(err);
  }
});

// ── DELETE /api/products/:id ───────────────────────────────────────────────
// Admin only
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.status(200).json({ success: true, message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
