const express = require('express');
const {
  createMeeting,
  getMeetings,
  getUserMeetings,
  updateMeetingStatus,
  joinMeeting,
  leaveMeeting,
  deleteMeeting,
} = require('../controllers/meetingController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, createMeeting);
router.get('/', auth, getMeetings);
router.get('/user/:userId', auth, getUserMeetings);
router.put('/:id/status', auth, updateMeetingStatus);
router.post('/:id/join', auth, joinMeeting);
router.post('/:id/leave', auth, leaveMeeting);
router.delete('/:id', auth, deleteMeeting);

module.exports = router;
