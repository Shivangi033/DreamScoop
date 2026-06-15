const express = require('express');
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// ── POST /api/orders ───────────────────────────────────────────────────────
// User places an order
router.post('/', protect, authorize('user'), async (req, res, next) => {
  try {
    const { items, deliveryAddress, specialInstructions } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must have at least one item.' });
    }

    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = await Order.create({
      user: req.user._id,
      items,
      totalAmount,
      deliveryAddress,
      specialInstructions,
    });

    // Emit to cafe dashboard via socket (io attached to req.app)
    const io = req.app.get('io');
    if (io) io.to('cafe').emit('new-order', order);

    res.status(201).json({ success: true, order });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/orders/my ────────────────────────────────────────────────────
// Logged-in user sees their own orders
router.get('/my', protect, authorize('user'), async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('items.product', 'name imageUrl category');
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/orders ────────────────────────────────────────────────────────
// Cafe and Admin see all orders (cafe sees live queue, admin sees everything)
router.get('/', protect, authorize('cafe', 'admin'), async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .populate('user', 'name email')
      .populate('items.product', 'name imageUrl');
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/orders/:id ────────────────────────────────────────────────────
router.get('/:id', protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('items.product', 'name imageUrl category');

    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    // Users can only see their own orders
    if (req.user.role === 'user' && order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.status(200).json({ success: true, order });
  } catch (err) {
    next(err);
  }
});

// ── PATCH /api/orders/:id/status ──────────────────────────────────────────
// Cafe updates order status
router.patch('/:id/status', protect, authorize('cafe', 'admin'), async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['accepted', 'preparing', 'ready', 'delivered', 'rejected'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    // Notify the specific user
    const io = req.app.get('io');
    if (io) io.to(`user-${order.user}`).emit('order-update', { orderId: order._id, status });

    res.status(200).json({ success: true, order });
  } catch (err) {
    next(err);
  }
});

// ── PATCH /api/orders/:id/reply ───────────────────────────────────────────
// Cafe sends a message / ETA to the customer
router.patch('/:id/reply', protect, authorize('cafe'), async (req, res, next) => {
  try {
    const { message, estimatedMinutes } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        cafeReply: { message, estimatedMinutes, repliedAt: new Date() },
      },
      { new: true }
    );
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    const io = req.app.get('io');
    if (io) io.to(`user-${order.user}`).emit('cafe-reply', { orderId: order._id, message, estimatedMinutes });

    res.status(200).json({ success: true, order });
  } catch (err) {
    next(err);
  }
});

// ── DELETE /api/orders/:id ─────────────────────────────────────────────────
// User can cancel a pending order
router.delete('/:id', protect, authorize('user'), async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    if (order.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Only pending orders can be cancelled.' });
    }
    order.status = 'cancelled';
    await order.save();
    res.status(200).json({ success: true, message: 'Order cancelled.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
