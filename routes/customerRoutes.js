const express = require('express');
const router = express.Router();
const {
  getCustomers,
  createCustomer,
  addPoints,
  usePoints
} = require('../controllers/customerController');

router.route('/')
  .get(getCustomers)
  .post(createCustomer);

router.post('/:id/add-points', addPoints);
router.post('/:id/use-points', usePoints);

module.exports = router;