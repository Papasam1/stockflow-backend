const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    action:  { type: String, required: true },                                       // e.g. 'Stock In'
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    qty:     { type: Number, default: null },
    user:    { type: String, required: true },
    type:    { type: String, enum: ['in', 'out', 'update'], required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Activity', activitySchema);
