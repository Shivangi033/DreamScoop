const mongoose = require('mongoose');

const diyItemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      default: 'My custom creation',
    },
    baseType: {
      type: String,
      enum: ['ice-cream', 'cake', 'cookie', 'chocolate'],
      required: true,
    },
    // Elements chosen in the DIY builder
    composition: {
      base: { type: String, default: '' },       // e.g. "vanilla cone"
      flavours: [String],                         // e.g. ["strawberry", "mango"]
      toppings: [String],                         // e.g. ["sprinkles", "choco chips"]
      sauce: { type: String, default: '' },
      extras: [String],
    },
    // AI-generated fields
    aiPrompt: { type: String, default: '' },
    aiDescription: { type: String, default: '' }, // Claude's text description
    generatedImageUrl: { type: String, default: '' },
    // Pricing — calculated server-side from composition
    estimatedPrice: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DIYItem', diyItemSchema);
