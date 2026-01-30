const Product = require('../models/Product');

async function listProducts(req, res) {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    return res.json(products);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load products' });
  }
}

async function getProduct(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Not found' });
    return res.json(product);
  } catch (err) {
    return res.status(400).json({ message: 'Invalid product id' });
  }
}

async function createProduct(req, res) {
  try {
    const { name, price, material, description, imageUrl } = req.body || {};

    if (!name || price === undefined || !material || !description || !imageUrl) {
      return res.status(400).json({ message: 'name, price, material, description, imageUrl are required' });
    }

    const product = await Product.create({
      name: String(name).trim(),
      price: Number(price),
      material: String(material).trim(),
      description: String(description).trim(),
      imageUrl: String(imageUrl).trim()
    });

    return res.status(201).json(product);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create product' });
  }
}

async function updateProduct(req, res) {
  try {
    const { name, price, material, description, imageUrl } = req.body || {};

    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      {
        ...(name !== undefined ? { name: String(name).trim() } : {}),
        ...(price !== undefined ? { price: Number(price) } : {}),
        ...(material !== undefined ? { material: String(material).trim() } : {}),
        ...(description !== undefined ? { description: String(description).trim() } : {}),
        ...(imageUrl !== undefined ? { imageUrl: String(imageUrl).trim() } : {})
      },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: 'Not found' });
    return res.json(updated);
  } catch (err) {
    return res.status(400).json({ message: 'Invalid product id' });
  }
}

async function deleteProduct(req, res) {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Not found' });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(400).json({ message: 'Invalid product id' });
  }
}

module.exports = { listProducts, getProduct, createProduct, updateProduct, deleteProduct };
