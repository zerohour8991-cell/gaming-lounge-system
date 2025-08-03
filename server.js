const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
// JWT Secret (ضعها في .env لاحقًا)
process.env.JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-here';

// ربط المسارات
app.use(express.json())
app.use('/api/auth', require('./routes/authRoutes'));

// تأكد من حماية المسارات
const { protect } = require('./controllers/authController');

// مثال: حماية مسارات الحجوزات
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/invoices', require('./routes/invoiceRoutes'));
app.use('/api/devices', require('./routes/deviceRoutes'));
app.use('/api/customers', protect, require('./routes/customerRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));

// Connect to MongoDB (local)
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gaminglounge', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {console.log('✅ MongoDB متصل بنجاح')
})
.catch(err => console.error('❌ خطأ في الاتصال:', err));

// جذر بسيط
app.get('/', (req, res) => {
  res.send(`
    <h1>🎮 نظام إدارة صالات الألعاب</h1>
    <p>النظام يعمل! اذهب إلى <a href="/api/devices">/api/devices</a></p>
  `);
});

// استخدم مسارات الأجهزة لاحقاً
app.use('/api/devices', require('./routes/deviceRoutes'));



app.use(express.static('public'));
// تشغيل السيرفر
app.listen(PORT, () => {
  console.log(`🟢 السيرفر يعمل على http://localhost:${PORT}`);
});