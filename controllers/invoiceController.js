const Invoice = require('../models/Invoice');
const Booking = require('../models/Booking');
const Device = require('../models/Device');

// إنشاء فاتورة جديدة
exports.createInvoice = async (req, res) => {
  try {
    const { bookingId } = req.body;

    // التحقق من الحجز
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'الحجز غير موجود' });
    }

    if (booking.status !== 'stopped') {
      return res.status(400).json({ message: 'الحجز لم يُوقف بعد' });
    }

    // التحقق من الجهاز
    const device = await Device.findById(booking.device);
    if (!device) {
      return res.status(404).json({ message: 'الجهاز غير موجود' });
    }
    if (!device || device.hourlyRate <= 0) {
  return res.status(400).json({ message: 'سعر الجهاز غير محدد' });
}

    // حساب الوقت بالساعات
    const durationMs = booking.endTime - booking.startTime;
    const hours = durationMs / (1000 * 60 * 60);
    const subTotal = hours * device.hourlyRate;
    const vatRate = 15.00;
    const vatAmount = subTotal * (vatRate / 100);
    const total = subTotal + vatAmount;

    // إنشاء الفاتورة
    const invoice = new Invoice({
      booking: booking._id,
      customer: booking.customer,
      customerName: booking.customerName,
      items: [
        {
          description: `حجز جهاز "${device.name}" لمدة ${Math.round(hours * 60)} دقيقة`,
          quantity: 1,
          unitPrice: subTotal,
          totalPrice: subTotal,
          totalMinutes: Math.round(hours * 60)
        }
      ],
      subtotal: subTotal,
      vatRate: vatRate,
      vatAmount: vatAmount,
      total: total
    });


    // قبل: await invoice.save();
if (!invoice.items || invoice.items.length === 0) {
  return res.status(400).json({ message: 'لا يمكن إنشاء فاتورة بدون بنود' });
}

if (typeof invoice.total !== 'number' || invoice.total <= 0) {
  return res.status(400).json({ message: 'الإجمالي غير صحيح' });
}

await invoice.save();

    res.status(201).json(invoice);
  } catch (err) {
    console.error('❌ خطأ في إنشاء الفاتورة:', err);
    res.status(500).json({
      message: 'فشل في إنشاء الفاتورة',
      error: err.message
    });
  }
};