const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Vendor = require('../models/Vendor');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ error: 'Token is not valid' });
    }

    if (!user.isActive) {
      return res.status(401).json({ error: 'Account is deactivated' });
    }

    req.user = decoded;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ error: 'Token is not valid' });
  }
};

// Admin authorization middleware
const adminAuthMiddleware = async (req, res, next) => {
  try {
    await authMiddleware(req, res, async () => {
      const user = await User.findById(req.user.userId);

      if (!user || user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
      }

      next();
    });
  } catch (error) {
    console.error('Admin auth middleware error:', error);
    res.status(403).json({ error: 'Access denied' });
  }
};

// Vendor authorization middleware — user must be a vendor with an approved shop
const vendorAuthMiddleware = async (req, res, next) => {
  try {
    await authMiddleware(req, res, async () => {
      const user = await User.findById(req.user.userId);

      if (!user || user.role !== 'vendor') {
        return res.status(403).json({ error: 'Access denied. Vendor account required.' });
      }

      const vendor = await Vendor.findOne({ owner: req.user.userId });
      if (!vendor) {
        return res.status(403).json({ error: 'No vendor shop found for this account.' });
      }

      if (vendor.status !== 'approved') {
        return res.status(403).json({
          error: `Your vendor account is ${vendor.status}. Please wait for admin approval.`
        });
      }

      req.vendor = vendor;
      next();
    });
  } catch (error) {
    console.error('Vendor auth middleware error:', error);
    res.status(403).json({ error: 'Access denied' });
  }
};

// Admin or Vendor — used for shared routes
const adminOrVendorMiddleware = async (req, res, next) => {
  try {
    await authMiddleware(req, res, async () => {
      const user = await User.findById(req.user.userId);

      if (!user) return res.status(403).json({ error: 'Access denied' });

      if (user.role === 'admin') {
        req.isAdmin = true;
        return next();
      }

      if (user.role === 'vendor') {
        const vendor = await Vendor.findOne({ owner: req.user.userId });
        if (!vendor || vendor.status !== 'approved') {
          return res.status(403).json({ error: 'Vendor account not approved.' });
        }
        req.vendor = vendor;
        req.isAdmin = false;
        return next();
      }

      return res.status(403).json({ error: 'Access denied.' });
    });
  } catch (error) {
    res.status(403).json({ error: 'Access denied' });
  }
};

module.exports = {
  auth: authMiddleware,
  adminAuth: adminAuthMiddleware,
  vendorAuth: vendorAuthMiddleware,
  adminOrVendorAuth: adminOrVendorMiddleware
};
