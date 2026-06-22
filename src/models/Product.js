const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true },
    sku:      { type: String, required: true, unique: true, trim: true, uppercase: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
    qty:      { type: Number, required: true, min: 0, default: 0 },
    price:    { type: Number, required: true, min: 0 },
    status:   { type: String, enum: ['In Stock', 'Low Stock', 'Out of Stock'], default: 'Out of Stock' },
  },
  { timestamps: true }
);

// Auto-compute status before every save
productSchema.pre('save', function (next) {
  if (this.qty === 0)       this.status = 'Out of Stock';
  else if (this.qty <= 10)  this.status = 'Low Stock';
  else                      this.status = 'In Stock';
  next();
});

// Also handle findOneAndUpdate
productSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate();
  if (update.qty !== undefined) {
    if (update.qty === 0)       update.status = 'Out of Stock';
    else if (update.qty <= 10)  update.status = 'Low Stock';
    else                        update.status = 'In Stock';
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
