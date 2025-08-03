const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  device: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device',
    required: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer'
  },
  customerName: {
    type: String,
    default: 'عميل عام'
  },
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: {
    type: Date
  },
  stoppedAt: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['occupied', 'stopped'],
    default: 'occupied'
  },
  totalTimeMinutes: {
    type: Number
  }
});

module.exports = mongoose.model('Booking', bookingSchema);