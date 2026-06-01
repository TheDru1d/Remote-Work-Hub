const express = require('express');
const multer = require('multer');
const {
  createVideoMessage,
  getVideoMessages,
  markAsRead,
  deleteVideoMessage,
} = require('../controllers/videoMessageController');
const auth = require('../middleware/auth');

const upload = multer({ storage: multer.memoryStorage() });
const router = express.Router();

router.post('/', auth, upload.single('video'), createVideoMessage);
router.get('/', auth, getVideoMessages);
router.put('/:id/read', auth, markAsRead);
router.delete('/:id', auth, deleteVideoMessage);

module.exports = router;
