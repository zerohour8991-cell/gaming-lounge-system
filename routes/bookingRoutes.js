const express = require('express');
const router = express.Router();
const { startBooking, stopBooking, getActiveBookings } = require('../controllers/bookingController');

router.route('/')
  .get(getActiveBookings)
  .post(startBooking);

router.post('/:id/stop', stopBooking);

module.exports = router;