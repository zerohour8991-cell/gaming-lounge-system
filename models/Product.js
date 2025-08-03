const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  costPrice: {
    type: Number,
    required: true, // لحساب الربح
    min: 0
  },
  stockQuantity: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  lowStockAlert: {
    type: Number,
    default: 5 // تنبيه عند تقل الكمية عن 5
  },
  category: {
    type: String,
    enum: ['مشروبات', 'وجبات', 'إكسسوارات', 'أجهزة', 'أخرى'],
    default: 'أخرى'
  },
  barcode: {
    type: String,
    unique: true,
    sparse: true // لا يفرض التفرد إذا كان null
  }
}, {
  timestamps: true
});

// طريقة للتحقق من نقص المخزون
productSchema.methods.isLowStock = function () {
  return this.stockQuantity <= this.lowStockAlert;
};

module.exports = mongoose.model('Product', productSchema);