const Activity = require('../models/Activity');

// GET /api/activity?limit=20
const getActivity = async (req, res, next) => {
  try {
    const limit = Number(req.query.limit) || 20;
    const activity = await Activity.find()
      .populate('product', 'name sku')
      .sort({ createdAt: -1 })
      .limit(limit);
    res.json(activity);
  } catch (err) {
    next(err);
  }
};

module.exports = { getActivity };
