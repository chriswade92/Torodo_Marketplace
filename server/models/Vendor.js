const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  shopName: {
    type: String,
    required: [true, 'Shop name is required'],
    trim: true,
    maxlength: [100, 'Shop name cannot exceed 100 characters']
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    default: ''
  },
  logo: {
    type: String,
    default: ''
  },
  coverImage: {
    type: String,
    default: ''
  },
  categories: [{
    type: String,
    enum: ['dairy', 'vegetables', 'fruits', 'poultry', 'fish', 'meat', 'beverages', 'grains', 'spices']
  }],
  location: {
    address: String,
    city: {
      type: String,
      default: 'Dakar'
    },
    region: String,
    country: {
      type: String,
      default: 'Senegal'
    },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  contact: {
    phone: String,
    email: String,
    whatsapp: String
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'suspended', 'rejected'],
    default: 'pending'
  },
  rating: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 }
  },
  stats: {
    totalSales: { type: Number, default: 0 },
    totalOrders: { type: Number, default: 0 },
    totalProducts: { type: Number, default: 0 }
  },
  commissionRate: {
    type: Number,
    default: 10,
    min: 0,
    max: 100
  },
  bankInfo: {
    bankName: String,
    accountNumber: String,
    accountName: String,
    waveNumber: String,
    orangeMoneyNumber: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  approvedAt: Date,
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  rejectionReason: String
}, {
  timestamps: true
});

// Auto-generate slug from shopName
vendorSchema.pre('validate', function(next) {
  if (this.isNew && !this.slug && this.shopName) {
    this.slug = this.shopName
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');
  }
  next();
});

vendorSchema.index({ owner: 1 });
vendorSchema.index({ status: 1 });
vendorSchema.index({ categories: 1 });
vendorSchema.index({ slug: 1 });
vendorSchema.index({ 'location.city': 1 });

module.exports = mongoose.model('Vendor', vendorSchema);
