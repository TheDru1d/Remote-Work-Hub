const { getMessages } = require("../services/chatStore");

// @desc    Get chat history for a channel
// @route   GET /api/chat/messages
exports.getChatMessages = (req, res) => {
  const { channelId = "global" } = req.query;
  try {
    const messages = getMessages(channelId);
    res.json({ channelId, messages });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
