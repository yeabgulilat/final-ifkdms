const express  = require('express');
const router   = express.Router();
const { getDashboardStats, getAnalytics } = require('../controllers/statsController');
const { protect, authorize } = require('../middleware/auth');

router.get('/dashboard', protect, authorize('admin', 'superadmin'), getDashboardStats);
router.get('/analytics', protect, authorize('admin', 'superadmin'), getAnalytics);

module.exports = router;