const express  = require('express');
const { getActivity }  = require('../controllers/activityController');
const { getSummary }   = require('../controllers/reportController');
const { protect }      = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/activity', getActivity);
router.get('/reports/summary', getSummary);

module.exports = router;
