const Product  = require('../models/Product');
const Category = require('../models/Category');
const Supplier = require('../models/Supplier');

// GET /api/reports/summary
const getSummary = async (req, res, next) => {
  try {
    const [
      totalProducts,
      totalSuppliers,
      totalCategories,
      stockValue,
      statusBreakdown,
      categoryBreakdown,
    ] = await Promise.all([
      Product.countDocuments(),
      Supplier.countDocuments(),
      Category.countDocuments(),

      // Total stock value
      Product.aggregate([
        { $group: { _id: null, total: { $sum: { $multiply: ['$qty', '$price'] } } } },
      ]),

      // Count by status
      Product.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),

      // Count by category (with name)
      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
        { $unwind: '$category' },
        { $project: { name: '$category.name', icon: '$category.icon', count: 1, _id: 0 } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.json({
      totalProducts,
      totalSuppliers,
      totalCategories,
      stockValue:        stockValue[0]?.total ?? 0,
      statusBreakdown:   statusBreakdown.map(s => ({ status: s._id, count: s.count })),
      categoryBreakdown,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getSummary };
