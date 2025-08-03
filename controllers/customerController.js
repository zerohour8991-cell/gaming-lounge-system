const Customer = require('../models/Customer');

// عرض جميع العملاء
exports.getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: 'خطأ في جلب العملاء', error: err.message });
  }
};

// إضافة عميل جديد
exports.createCustomer = async (req, res) => {
  try {
    const { name, phone, email, loyaltyPoints, notes } = req.body;

    // تأكد أن loyaltyPoints رقم، وإلا اجعله 0
    const points = parseInt(loyaltyPoints);
    const validPoints = isNaN(points) ? 0 : points;

    const customer = new Customer({
      name,
      phone,
      email,
      loyaltyPoints: validPoints,
      notes
    });

    await customer.save();
    res.status(201).json(customer);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'العميل مسجل مسبقًا بهذا الرقم' });
    }
    res.status(400).json({ 
      message: 'فشل في إضافة العميل', 
      error: err.message 
    });
  }
};

// تحديث نقاط العميل بعد عملية شراء
exports.addPoints = async (req, res) => {
  try {
    const { id } = req.params;
    const { points } = req.body;

    const customer = await Customer.findById(id);
    if (!customer) return res.status(404).json({ message: 'العميل غير موجود' });

    customer.loyaltyPoints += points;
    await customer.save();

    res.json({
      message: `تمت إضافة ${points} نقطة`,
      newPoints: customer.loyaltyPoints
    });
  } catch (err) {
    res.status(500).json({ message: 'خطأ', error: err.message });
  }
};

// خصم نقاط (مثلاً عند منح خصم)
exports.usePoints = async (req, res) => {
  try {
    const { id } = req.params;
    const { points } = req.body;

    const customer = await Customer.findById(id);
    if (!customer) return res.status(404).json({ message: 'العميل غير موجود' });

    if (customer.loyaltyPoints < points) {
      return res.status(400).json({ 
        message: 'النقاط غير كافية', 
        available: customer.loyaltyPoints 
      });
    }

    customer.loyaltyPoints -= points;
    await customer.save();

    res.json({
      message: `تم استخدام ${points} نقطة`,
      remaining: customer.loyaltyPoints
    });
  } catch (err) {
    res.status(500).json({ message: 'خطأ', error: err.message });
  }
};