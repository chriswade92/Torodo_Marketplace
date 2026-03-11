const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Product = require('../models/Product');
const { auth, adminAuth, vendorAuth, adminOrVendorAuth } = require('../middleware/auth');
const router = express.Router();

// ─── Multer setup for product images ─────────────────────
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `product-${Date.now()}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// ─── PUBLIC ROUTES ────────────────────────────────────────

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const {
      page = 1, limit = 12, category, subcategory, vendor,
      minPrice, maxPrice, search, featured, inStock,
      sortBy = 'createdAt', sortOrder = 'desc'
    } = req.query;

    const filter = { status: 'active' };
    if (category) filter.category = category;
    if (subcategory) filter.subcategory = subcategory;
    if (vendor) filter.vendor = vendor;
    if (featured === 'true') filter.featured = true;
    if (inStock === 'true') filter['inventory.quantity'] = { $gt: 0 };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }
    if (search) filter.$text = { $search: search };

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('vendor', 'shopName slug logo location')
        .sort(sort).skip(skip).limit(parseInt(limit)),
      Product.countDocuments(filter)
    ]);

    res.json({
      products,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalProducts: total,
        hasNext: skip + products.length < total,
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/products/categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await Product.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/products/featured
router.get('/featured', async (req, res) => {
  try {
    const { limit = 8 } = req.query;
    const products = await Product.find({ featured: true, status: 'active', 'inventory.quantity': { $gt: 0 } })
      .populate('vendor', 'shopName slug logo')
      .limit(parseInt(limit))
      .sort({ 'rating.average': -1, createdAt: -1 });
    res.json({ products });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/products/low-stock (admin only)
router.get('/low-stock', adminAuth, async (req, res) => {
  try {
    const products = await Product.getLowStockProducts();
    res.json({ products });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/products/category/:category
router.get('/category/:category', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const products = await Product.getByCategory(req.params.category, parseInt(limit));
    res.json({ products });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('vendor', 'shopName slug logo location contact rating');
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ product });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── ADMIN + VENDOR WRITE ROUTES ─────────────────────────

// POST /api/products — Admin creates platform product; Vendor creates own product
router.post('/', adminOrVendorAuth, async (req, res) => {
  try {
    const productData = { ...req.body };
    if (!req.isAdmin) {
      // vendor — force vendor field to their own shop
      productData.vendor = req.vendor._id;
    }
    const product = new Product(productData);
    await product.save();
    res.status(201).json({ message: 'Product created successfully', product });
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ error: error.message });
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/products/:id
router.put('/:id', adminOrVendorAuth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    if (!req.isAdmin) {
      if (!product.vendor || product.vendor.toString() !== req.vendor._id.toString()) {
        return res.status(403).json({ error: 'You can only edit your own products' });
      }
    }

    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ message: 'Product updated successfully', product: updated });
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ error: error.message });
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/products/:id — soft delete
router.delete('/:id', adminOrVendorAuth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    if (!req.isAdmin) {
      if (!product.vendor || product.vendor.toString() !== req.vendor._id.toString()) {
        return res.status(403).json({ error: 'You can only delete your own products' });
      }
    }

    await Product.findByIdAndUpdate(req.params.id, { status: 'discontinued' });
    res.json({ message: 'Product discontinued successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/products/:id/inventory
router.put('/:id/inventory', adminOrVendorAuth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    if (!req.isAdmin) {
      if (!product.vendor || product.vendor.toString() !== req.vendor._id.toString()) {
        return res.status(403).json({ error: 'You can only update your own inventory' });
      }
    }

    const { quantity, operation = 'set' } = req.body;
    if (operation === 'set') {
      product.inventory.quantity = quantity;
      if (quantity === 0) product.status = 'out_of_stock';
      else if (product.status === 'out_of_stock') product.status = 'active';
      await product.save();
    } else {
      await product.updateInventory(quantity, operation);
    }

    res.json({ message: 'Inventory updated successfully', product });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/products/:id/images — upload product image
router.post('/:id/images', adminOrVendorAuth, upload.single('image'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    if (!req.isAdmin) {
      if (!product.vendor || product.vendor.toString() !== req.vendor._id.toString()) {
        return res.status(403).json({ error: 'You can only upload images for your own products' });
      }
    }

    if (!req.file) return res.status(400).json({ error: 'No image file provided' });

    const imageUrl = `/uploads/${req.file.filename}`;
    const isPrimary = product.images.length === 0;
    product.images.push({ url: imageUrl, isPrimary });
    await product.save();

    res.json({ message: 'Image uploaded', imageUrl, product });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
