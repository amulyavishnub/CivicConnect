const express = require('express');
const { getPublicStats, getDashboardAnalytics } = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/public', getPublicStats);
router.get('/dashboard', protect, getDashboardAnalytics);

module.exports = router;
