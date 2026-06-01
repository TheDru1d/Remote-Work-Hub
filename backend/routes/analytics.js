const express = require('express');
const {
  getUserAnalytics,
  getTeamAnalytics,
  recordActivity,
  getProductivitySummary,
} = require('../controllers/analyticsController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/user/:userId', auth, getUserAnalytics);
router.get('/team/:teamId', auth, getTeamAnalytics);
router.get('/summary', auth, getProductivitySummary);
router.post('/activity', auth, recordActivity);

module.exports = router;
