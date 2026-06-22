const Product  = require('../models/Product');
const Activity = require('../models/Activity');

// GET /api/products?search=&category=&status=&page=1&limit=20
const getProducts = async (req, res, next) => {
  try {
    const { search, category, status, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (search)   filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku:  { $regex: search, $options: 'i' } },
    ];
    if (category) filter.category = category;
    if (status)   filter.status   = status;

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(filter);

    const products = await Product.find(filter)
      .populate('category', 'name icon')
      .populate('supplier', 'name email contact')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      products,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/:id
const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name icon')
      .populate('supplier', 'name email contact');

    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    next(err);
  }
};

// POST /api/products
const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    await product.populate('category', 'name icon');
    await product.populate('supplier', 'name email contact');

    await Activity.create({
      action: 'Created', product: product._id,
      qty: product.qty, user: req.user.name, type: 'in',
    });

    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/products/:id
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    })
      .populate('category', 'name icon')
      .populate('supplier', 'name email contact');

    if (!product) return res.status(404).json({ message: 'Product not found' });

    await Activity.create({
      action: 'Updated', product: product._id,
      qty: null, user: req.user.name, type: 'update',
    });

    res.json(product);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
};

// POST /api/products/:id/stock-in
const stockIn = async (req, res, next) => {
  try {
    const { qty } = req.body;
    if (!qty || qty <= 0) return res.status(400).json({ message: 'qty must be a positive number' });

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    product.qty += Number(qty);
    await product.save();
    await product.populate('category', 'name icon');
    await product.populate('supplier', 'name email contact');

    await Activity.create({
      action: 'Stock In', product: product._id,
      qty, user: req.user.name, type: 'in',
    });

    res.json(product);
  } catch (err) {
    next(err);
  }
};

// POST /api/products/:id/stock-out
const stockOut = async (req, res, next) => {
  try {
    const { qty } = req.body;
    if (!qty || qty <= 0) return res.status(400).json({ message: 'qty must be a positive number' });

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.qty < qty) return res.status(400).json({ message: 'Insufficient stock' });

    product.qty -= Number(qty);
    await product.save();
    await product.populate('category', 'name icon');
    await product.populate('supplier', 'name email contact');

    await Activity.create({
      action: 'Stock Out', product: product._id,
      qty, user: req.user.name, type: 'out',
    });

    res.json(product);
  } catch (err) {
    next(err);
  }
};

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct, stockIn, stockOut };
