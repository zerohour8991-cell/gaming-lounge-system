const Product = require('../models/Product');

// عرض كل المنتجات
exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'خطأ في جلب المنتجات', error: err.message });
  }
};

// إضافة منتج جديد
exports.createProduct = async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: 'فشل في إضافة المنتج', error: err.message });
  }
};

// تحديث كمية المنتج (مثلاً بعد بيع)
exports.updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body; // كمية المباعة (مثلاً 2)

    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: 'المنتج غير موجود' });

    if (product.stockQuantity < quantity) {
      return res.status(400).json({ 
        message: 'الكمية غير كافية في المخزون',
        available: product.stockQuantity
      });
    }

    product.stockQuantity -= quantity;
    await product.save();

    res.json({
      message: 'تم تحديث الكمية',
      newStock: product.stockQuantity,
      lowStockAlert: product.isLowStock()
    });
  } catch (err) {
    res.status(500).json({ message: 'خطأ', error: err.message });
  }
};

// منتجات منخفضة المخزون
exports.getLowStockProducts = async (req, res) => {
  try {
    const products = await Product.find({
      stockQuantity: { $lte: "$lowStockAlert" }
    });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'خطأ', error: err.message });
  }
};