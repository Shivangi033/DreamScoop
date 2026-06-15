const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null, // null if it's a DIY item
    },
    diyItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DIYItem',
      default: null,
    },
    name: { type: String, required: true }, // snapshot name at order time
    price: { type: Number, required: true }, // snapshot price at order time
    quantity: { type: Number, required: true, min: 1 },
    customNote: { type: String, default: '' },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: [orderItemSchema],
    totalAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'preparing', 'ready', 'delivered', 'rejected', 'cancelled'],
      default: 'pending',
    },
    cafeReply: {
      message: { type: String, default: '' },
      estimatedMinutes: { type: Number, default: null },
      repliedAt: { type: Date, default: null },
    },
    deliveryAddress: {
      type: String,
      default: '',
    },
    specialInstructions: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
