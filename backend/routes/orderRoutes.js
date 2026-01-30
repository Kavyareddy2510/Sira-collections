const express = require('express');
const { auth } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');
const { createOrder } = require('../controllers/orderController');

const router = express.Router();

router.post('/', auth, requireRole(['buyer']), createOrder);

module.exports = router;
