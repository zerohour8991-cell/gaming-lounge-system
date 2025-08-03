const Device = require('../models/Device');

// جلب جميع الأجهزة
exports.getAllDevices = async (req, res) => {
  try {
    const devices = await Device.find();
    res.json(devices);
  } catch (err) {
    res.status(500).json({
      message: 'خطأ في جلب الأجهزة',
      error: err.message
    });
  }
};

// إضافة جهاز جديد
exports.createDevice = async (req, res) => {
  try {
    const device = new Device(req.body);
    await device.save();
    res.status(201).json(device);
  } catch (err) {
    res.status(400).json({ message: 'فشل في إضافة الجهاز', error: err.message });
  }
};