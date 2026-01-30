const express = require('express');
const { auth } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');
const {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');

const router = express.Router();

router.get('/', listProducts);
router.get('/:id', getProduct);

router.post('/', auth, requireRole(['owner']), createProduct);
router.put('/:id', auth, requireRole(['owner']), updateProduct);
router.delete('/:id', auth, requireRole(['owner']), deleteProduct);

module.exports = router;
