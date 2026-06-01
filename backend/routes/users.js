const express = require('express');
const {
  getAllUsers,
  getUser,
  updateUserStatus,
  getTeamAvailability,
  searchUsers,
} = require('../controllers/userController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, getAllUsers);
router.get('/search', auth, searchUsers);
router.get('/:id', auth, getUser);
router.put('/:id/status', auth, updateUserStatus);
router.get('/team/:teamId/availability', auth, getTeamAvailability);

module.exports = router;
