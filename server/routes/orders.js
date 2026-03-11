const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { auth, adminAuth, adminOrVendorAuth } = require('../middleware/auth');
const router = express.Router();

// POST /api/orders — create order (customer)
router.post('/', auth, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, deliveryMethod, deliveryFee, deliveryZone, notes } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item' });
    }

    let subtotal = 0;
    const processedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId).populate('vendor', '_id');
      if (!product) return res.status(400).json({ error: `Product ${item.productId} not found` });

      if (product.inventory.quantity < item.quantity) {
        return res.status(400).json({
          error: `Insufficient stock for ${product.name}. Available: ${product.inventory.quantity}`
        });
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      processedItems.push({
        product: product._id,
        vendor: product.vendor?._id || null,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        unit: product.inventory.unit || 'pieces',
        total: itemTotal,
        image: product.images[0]?.url || ''
      });

      await product.updateInventory(item.quantity, 'subtract');
    }

    const estimatedDelivery = new Date();
    if (deliveryMethod === 'express') estimatedDelivery.setDate(estimatedDelivery.getDate() + 1);
    else if (deliveryMethod === 'same_day') estimatedDelivery.setHours(estimatedDelivery.getHours() + 6);
    else estimatedDelivery.setDate(estimatedDelivery.getDate() + 3);

    const shipping = deliveryFee || (deliveryMethod === 'express' ? 2000 : deliveryMethod === 'same_day' ? 3000 : 1000);

    const order = new Order({
      customer: req.user.userId,
      items: processedItems,
      subtotal,
      shipping,
      total: subtotal + shipping,
      paymentMethod,
      shippingAddress,
      delivery: { method: deliveryMethod || 'standard', estimatedDelivery },
      notes: { customer: deliveryZone ? `Zone: ${deliveryZone}${notes ? ' | ' + notes : ''}` : notes }
    });

    await order.save();
    res.status(201).json({ message: 'Order created successfully', order });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Server error creating order' });
  }
});

// GET /api/orders — list orders (role-scoped)
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const user = await User.findById(req.user.userId);

    let filter = {};
    if (user.role === 'customer') {
      filter.customer = req.user.userId;
    } else if (user.role === 'vendor') {
      const Vendor = require('../models/Vendor');
      const vendor = await Vendor.findOne({ owner: req.user.userId });
      if (vendor) filter['items.vendor'] = vendor._id;
    }
    // admin: no filter — sees all

    if (status && status !== 'all') filter.status = status;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('customer', 'name email phone')
        .populate('items.product', 'name images')
        .populate('items.vendor', 'shopName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Order.countDocuments(filter)
    ]);

    res.json({
      orders,
      pagination: { currentPage: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)), totalOrders: total }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/orders/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone address')
      .populate('items.product', 'name images description')
      .populate('items.vendor', 'shopName');

    if (!order) return res.status(404).json({ error: 'Order not found' });

    const user = await User.findById(req.user.userId);
    if (user.role === 'customer' && order.customer._id.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (user.role === 'vendor') {
      const Vendor = require('../models/Vendor');
      const vendor = await Vendor.findOne({ owner: req.user.userId });
      const hasItems = order.items.some(i => i.vendor?.toString() === vendor?._id?.toString());
      if (!hasItems) return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ order });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/orders/:id/status — admin or vendor
router.put('/:id/status', adminOrVendorAuth, async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    if (!req.isAdmin) {
      // vendor can only update to 'processing' or 'shipped' for their own items
      const allowed = ['processing', 'shipped'];
      if (!allowed.includes(status)) {
        return res.status(403).json({ error: `Vendors can only set status to: ${allowed.join(', ')}` });
      }
      const hasItems = order.items.some(i => i.vendor?.toString() === req.vendor._id.toString());
      if (!hasItems) return res.status(403).json({ error: 'Access denied' });
    }

    await order.updateStatus(status, note, req.user.userId);
    res.json({ message: 'Order status updated successfully', order });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
