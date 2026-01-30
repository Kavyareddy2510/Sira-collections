const Order = require('../models/Order');
const Product = require('../models/Product');

async function createOrder(req, res) {
  try {
    const { productId, shippingAddress, paymentMethod } = req.body || {};

    if (!productId || !shippingAddress || !paymentMethod) {
      return res.status(400).json({ message: 'productId, shippingAddress, paymentMethod are required' });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const requiredFields = ['fullName', 'phone', 'line1', 'city', 'state', 'pincode'];
    for (const f of requiredFields) {
      if (!shippingAddress[f]) {
        return res.status(400).json({ message: `shippingAddress.${f} is required` });
      }
    }

    const order = await Order.create({
      buyerId: req.user.id,
      productId: product._id,
      shippingAddress: {
        fullName: String(shippingAddress.fullName).trim(),
        phone: String(shippingAddress.phone).trim(),
        line1: String(shippingAddress.line1).trim(),
        line2: shippingAddress.line2 ? String(shippingAddress.line2).trim() : '',
        city: String(shippingAddress.city).trim(),
        state: String(shippingAddress.state).trim(),
        pincode: String(shippingAddress.pincode).trim()
      },
      paymentMethod,
      priceAtPurchase: product.price
    });

    return res.status(201).json(order);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to place order' });
  }
}

module.exports = { createOrder };
