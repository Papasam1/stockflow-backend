const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema(
  {
    name:    { type: String, required: true, trim: true },
    contact: { type: String, trim: true },
    email:   { type: String, trim: true, lowercase: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Virtual: count products from this supplier
supplierSchema.virtual('products', {
  ref:          'Product',
  localField:   '_id',
  foreignField: 'supplier',
  count:        true,
});

module.exports = mongoose.model('Supplier', supplierSchema);
