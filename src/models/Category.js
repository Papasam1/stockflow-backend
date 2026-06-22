const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    icon: { type: String, default: '📦' },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Virtual: count products in this category
categorySchema.virtual('count', {
  ref:          'Product',
  localField:   '_id',
  foreignField: 'category',
  count:        true,
});

module.exports = mongoose.model('Category', categorySchema);
