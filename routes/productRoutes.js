const express = require('express');
const router = express.Router();
const {
  getProducts,
  createProduct,
  updateStock,
  getLowStockProducts
} = require('../controllers/productController');

router.route('/')
  .get(getProducts)
  .post(createProduct);

router.get('/low-stock', getLowStockProducts);
router.post('/:id/update-stock', updateStock);

module.exports = router;