const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    default: 'بلاي ستيشن'
  },
  hourlyRate: {
    type: Number,
    required: true,
    default: 20
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'maintenance'],
    default: 'available'
  }
});

module.exports = mongoose.model('Device', deviceSchema);