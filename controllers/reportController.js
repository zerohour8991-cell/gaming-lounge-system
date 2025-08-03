const Booking = require('../models/Booking');
const Invoice = require('../models/Invoice');
const Device = require('../models/Device');
const Customer = require('../models/Customer');

// تقرير يومي
exports.dailyReport = async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    // الحجوزات النشطة (تم إيقافها اليوم)
    const bookings = await Booking.find({
      status: 'stopped',
      stoppedAt: { $gte: startOfDay, $lte: endOfDay }
    });

    // الفواتير
    const invoices = await Invoice.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    });

    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.total, 0);
    const totalInvoices = invoices.length;

    // أكثر جهاز استخدامًا
    const deviceUsage = {};
    await Promise.all(bookings.map(async (b) => {
      const device = await Device.findById(b.device);
      const name = device?.name || 'جهاز غير معروف';
      deviceUsage[name] = (deviceUsage[name] || 0) + 1;
    }));

    const topDevice = Object.keys(deviceUsage).length > 0
      ? Object.keys(deviceUsage).reduce((a, b) => deviceUsage[a] > deviceUsage[b] ? a : b)
      : 'لا يوجد';

    // عملاء جدد
    const newCustomers = await Customer.countDocuments({
      joinDate: { $gte: startOfDay, $lte: endOfDay }
    });

    res.json({
      date: new Date().toLocaleDateString('ar-SA'),
      summary: {
        totalBookings: bookings.length,
        totalRevenue: totalRevenue.toFixed(2),
        totalInvoices: totalInvoices,
        newCustomers: newCustomers,
        topDevice: topDevice,
        deviceUsage: deviceUsage
      }
    });

  } catch (err) {
    res.status(500).json({
      message: 'خطأ في إنشاء التقرير',
      error: err.message
    });
  }
};