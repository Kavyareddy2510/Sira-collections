const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    shippingAddress: {
      fullName: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      line1: { type: String, required: true, trim: true },
      line2: { type: String, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      pincode: { type: String, required: true, trim: true }
    },
    paymentMethod: { type: String, required: true, enum: ['upi', 'card', 'cod'] },
    priceAtPurchase: { type: Number, required: true, min: 0 },
    status: { type: String, required: true, enum: ['placed'], default: 'placed' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
