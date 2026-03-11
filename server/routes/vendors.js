const express = require('express');
const router = express.Router();
const Vendor = require('../models/Vendor');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { auth, adminAuth, vendorAuth } = require('../middleware/auth');

// ─── PUBLIC ───────────────────────────────────────────────

// GET /api/vendors — list all approved vendors
router.get('/', async (req, res) => {
  try {
    const { category, city, search, page = 1, limit = 20 } = req.query;
    const filter = { status: 'approved', isActive: true };

    if (category) filter.categories = category;
    if (city) filter['location.city'] = { $regex: city, $options: 'i' };
    if (search) filter.shopName = { $regex: search, $options: 'i' };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [vendors, total] = await Promise.all([
      Vendor.find(filter)
        .select('-bankInfo -commissionRate -approvedBy -rejectionReason')
        .populate('owner', 'name email')
        .sort({ 'rating.average': -1, createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Vendor.countDocuments(filter)
    ]);

    res.json({ vendors, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/vendors/:id — get a single vendor's public profile
router.get('/:id', async (req, res) => {
  try {
    const vendor = await Vendor.findOne({
      _id: req.params.id,
      status: 'approved',
      isActive: true
    })
      .select('-bankInfo -commissionRate -approvedBy -rejectionReason')
      .populate('owner', 'name');

    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });
    res.json(vendor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/vendors/:id/products — get products for a vendor
router.get('/:id/products', async (req, res) => {
  try {
    const { category, page = 1, limit = 20 } = req.query;
    const filter = { vendor: req.params.id, status: 'active' };
    if (category) filter.category = category;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [products, total] = await Promise.all([
      Product.find(filter).sort({ featured: -1, createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Product.countDocuments(filter)
    ]);

    res.json({ products, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── VENDOR REGISTRATION (authenticated user registers a shop) ───

// POST /api/vendors/register — any authenticated user can apply to become a vendor
router.post('/register', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const existing = await Vendor.findOne({ owner: req.user.userId });
    if (existing) return res.status(400).json({ error: 'You already have a vendor application.' });

    const { shopName, description, categories, location, contact } = req.body;
    if (!shopName) return res.status(400).json({ error: 'Shop name is required' });

    const vendor = new Vendor({
      owner: req.user.userId,
      shopName,
      description,
      categories: categories || [],
      location,
      contact
    });

    await vendor.save();

    // Update user role to vendor
    await User.findByIdAndUpdate(req.user.userId, { role: 'vendor' });

    res.status(201).json({
      message: 'Vendor application submitted. Awaiting admin approval.',
      vendor
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── VENDOR (own shop management) ────────────────────────

// GET /api/vendors/me/profile — get own vendor profile
router.get('/me/profile', vendorAuth, async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.vendor._id).populate('owner', 'name email phone');
    res.json(vendor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/vendors/me/profile — update own vendor profile
router.put('/me/profile', vendorAuth, async (req, res) => {
  try {
    const { shopName, description, categories, location, contact, bankInfo } = req.body;
    const update = {};
    if (shopName) update.shopName = shopName;
    if (description !== undefined) update.description = description;
    if (categories) update.categories = categories;
    if (location) update.location = location;
    if (contact) update.contact = contact;
    if (bankInfo) update.bankInfo = bankInfo;

    const vendor = await Vendor.findByIdAndUpdate(req.vendor._id, update, { new: true });
    res.json(vendor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/vendors/me/dashboard — vendor dashboard stats
router.get('/me/dashboard', vendorAuth, async (req, res) => {
  try {
    const vendorId = req.vendor._id;

    const [products, orders] = await Promise.all([
      Product.find({ vendor: vendorId }),
      Order.find({ 'items.vendor': vendorId })
    ]);

    const totalRevenue = orders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => {
        const vendorItems = o.items.filter(i => i.vendor?.toString() === vendorId.toString());
        return sum + vendorItems.reduce((s, i) => s + i.total, 0);
      }, 0);

    const statusCounts = orders.reduce((acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    }, {});

    res.json({
      totalProducts: products.length,
      activeProducts: products.filter(p => p.status === 'active').length,
      lowStockProducts: products.filter(p => p.inventory.quantity <= p.inventory.lowStockThreshold && p.inventory.quantity > 0).length,
      totalOrders: orders.length,
      pendingOrders: statusCounts.pending || 0,
      totalRevenue,
      statusCounts
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/vendors/me/orders — vendor's orders
router.get('/me/orders', vendorAuth, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const vendorId = req.vendor._id;

    const filter = { 'items.vendor': vendorId };
    if (status && status !== 'all') filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('customer', 'name email phone')
        .populate('items.product', 'name images')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Order.countDocuments(filter)
    ]);

    res.json({ orders, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── ADMIN VENDOR MANAGEMENT ──────────────────────────────

// GET /api/vendors/admin/all — all vendors (any status)
router.get('/admin/all', adminAuth, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [vendors, total] = await Promise.all([
      Vendor.find(filter)
        .populate('owner', 'name email phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Vendor.countDocuments(filter)
    ]);

    res.json({ vendors, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/vendors/admin/:id/status — approve, suspend, reject a vendor
router.put('/admin/:id/status', adminAuth, async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    const allowedStatuses = ['approved', 'suspended', 'rejected'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const update = { status };
    if (status === 'approved') {
      update.approvedAt = new Date();
      update.approvedBy = req.user.userId;
    }
    if (status === 'rejected' && rejectionReason) {
      update.rejectionReason = rejectionReason;
    }

    const vendor = await Vendor.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('owner', 'name email');

    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

    // If suspended or rejected, deactivate user's vendor role
    if (status === 'suspended' || status === 'rejected') {
      await User.findByIdAndUpdate(vendor.owner._id, { role: 'customer' });
    } else if (status === 'approved') {
      await User.findByIdAndUpdate(vendor.owner._id, { role: 'vendor' });
    }

    res.json({ message: `Vendor ${status} successfully`, vendor });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/vendors/admin/:id — hard delete (admin only, use sparingly)
router.delete('/admin/:id', adminAuth, async (req, res) => {
  try {
    const vendor = await Vendor.findByIdAndDelete(req.params.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

    // Reset owner role to customer
    await User.findByIdAndUpdate(vendor.owner, { role: 'customer' });

    res.json({ message: 'Vendor deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
