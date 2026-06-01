const express = require("express");
const { getChatMessages } = require("../controllers/chatController");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/messages", auth, getChatMessages);

module.exports = router;
