const express = require('express');
const {
  getProducts, getProduct, createProduct,
  updateProduct, deleteProduct, stockIn, stockOut,
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // all product routes require auth

router.route('/')
  .get(getProducts)
  .post(createProduct);

router.route('/:id')
  .get(getProduct)
  .patch(updateProduct)
  .delete(adminOnly, deleteProduct);

router.post('/:id/stock-in',  stockIn);
router.post('/:id/stock-out', stockOut);

module.exports = router;
