const Booking = require('../models/Booking');
const Device = require('../models/Device');

// بدء حجز جديد
exports.startBooking = async (req, res) => {
  try {
    const { deviceId, customerName = 'عميل عام', customerId } = req.body;

    const device = await Device.findById(deviceId);
    if (!device) return res.status(404).json({ message: 'الجهاز غير موجود' });

    if (device.status !== 'available') {
      return res.status(400).json({ message: 'الجهاز غير متاح حاليًا' });
    }

    const booking = new Booking({
      device: deviceId,
      customer: customerId,
      customerName,
      startTime: new Date()
    });

    await booking.save();

    // تحديث حالة الجهاز
    device.status = 'occupied';
    await device.save();

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({
      message: 'فشل في بدء الحجز',
      error: err.message
    });
  }
};

// إيقاف حجز
exports.stopBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id);
    if (!booking) return res.status(404).json({ message: 'الحجز غير موجود' });

    if (booking.status === 'stopped') {
      return res.status(400).json({ message: 'الحجز مُوقف مسبقًا' });
    }

    booking.endTime = new Date();
    booking.stoppedAt = new Date();
    booking.status = 'stopped';
    booking.totalTimeMinutes = Math.floor((booking.endTime - booking.startTime) / (1000 * 60));
    
    await booking.save();

    // تحديث حالة الجهاز
    const device = await Device.findById(booking.device);
    if (device) {
      device.status = 'available';
      await device.save();
    }

    res.json(booking);
  } catch (err) {
    res.status(500).json({
      message: 'فشل في إيقاف الحجز',
      error: err.message
    });
  }
};

// جلب الحجوزات النشطة
exports.getActiveBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ status: 'occupied' })
      .populate('device', 'name type')
      .select('startTime customerName status device');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({
      message: 'خطأ في جلب الحجوزات',
      error: err.message
    });
  }
};