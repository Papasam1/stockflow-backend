require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./db');

const User     = require('../models/User');
const Product  = require('../models/Product');
const Category = require('../models/Category');
const Supplier = require('../models/Supplier');
const Activity = require('../models/Activity');

const seed = async () => {
  await connectDB();

  // Clear existing
  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    Category.deleteMany({}),
    Supplier.deleteMany({}),
    Activity.deleteMany({}),
  ]);
  console.log('🗑️  Cleared existing data');

  // Admin user
  const passwordHash = await bcrypt.hash('password', 10);
  await User.create({
    name: 'Admin User',
    email: 'admin@stockflow.ng',
    password: passwordHash,
    role: 'admin',
  });
  console.log('👤 Admin user created');

  // Categories
  const categories = await Category.insertMany([
    { name: 'Electronics', icon: '💻' },
    { name: 'Furniture',   icon: '🪑' },
    { name: 'Stationery',  icon: '📝' },
    { name: 'Cleaning',    icon: '🧹' },
    { name: 'Beverages',   icon: '☕' },
  ]);
  console.log('🏷️  Categories seeded');

  // Suppliers
  const suppliers = await Supplier.insertMany([
    { name: 'TechHub Nigeria', contact: '+234 801 234 5678', email: 'sales@techhub.ng' },
    { name: 'FurnPro Ltd',     contact: '+234 802 345 6789', email: 'order@furnpro.com' },
    { name: 'PrintWorks',      contact: '+234 803 456 7890', email: 'info@printworks.ng' },
  ]);
  console.log('🏭 Suppliers seeded');

  const [electronics, furniture, stationery] = categories;
  const [techHub, furnPro, printWorks]       = suppliers;

  // Products — use create() (not insertMany) so the pre('save') hook runs
  // and each product's status is computed from its qty. insertMany bypasses
  // save middleware, which would leave every product at the default status.
  const productData = [
    { name: 'Wireless Headphones', sku: 'WH-001', category: electronics._id, qty: 45, price: 12500, supplier: techHub._id },
    { name: 'Office Chair',        sku: 'OC-002', category: furniture._id,   qty: 8,  price: 35000, supplier: furnPro._id },
    { name: 'A4 Paper (Ream)',     sku: 'PP-003', category: stationery._id,  qty: 0,  price: 1800,  supplier: printWorks._id },
    { name: 'Standing Desk',       sku: 'SD-004', category: furniture._id,   qty: 20, price: 95000, supplier: furnPro._id },
    { name: 'USB-C Hub',           sku: 'UH-005', category: electronics._id, qty: 5,  price: 8500,  supplier: techHub._id },
  ];
  const products = [];
  for (const p of productData) products.push(await Product.create(p));
  console.log('📦 Products seeded');

  // Activity log
  await Activity.insertMany([
    { action: 'Stock In',  product: products[0]._id, qty: 20,   user: 'Admin',   type: 'in' },
    { action: 'Updated',   product: products[1]._id, qty: null, user: 'Admin',   type: 'update' },
    { action: 'Stock Out', product: products[2]._id, qty: 50,   user: 'Manager', type: 'out' },
    { action: 'Stock In',  product: products[3]._id, qty: 10,   user: 'Admin',   type: 'in' },
    { action: 'Stock Out', product: products[4]._id, qty: 3,    user: 'Manager', type: 'out' },
  ]);
  console.log('📋 Activity log seeded');

  console.log('\n✅ Seed complete!');
  process.exit(0);
};

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
