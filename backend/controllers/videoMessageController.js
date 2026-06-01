const VideoMessage = require("../models/VideoMessage");
const { uploadToS3, deleteFromS3 } = require("../config/s3");

// @desc    Create async video message
// @route   POST /api/video-messages
exports.createVideoMessage = async (req, res) => {
  try {
    const { message, receiver, channel } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "Video file required" });
    }

    // Upload to S3
    const videoUrl = await uploadToS3(req.file, "video-messages");

    const videoMessage = new VideoMessage({
      sender: req.userId,
      receiver,
      channel,
      videoUrl,
      message,
      duration: req.body.duration,
    });

    await videoMessage.save();
    await videoMessage.populate("sender", "name email avatar");

    res.status(201).json(videoMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get video messages
// @route   GET /api/video-messages
exports.getVideoMessages = async (req, res) => {
  try {
    const { receiver, channel } = req.query;

    let query = {};
    if (receiver) query.receiver = receiver;
    if (channel) query.channel = channel;

    const messages = await VideoMessage.find(query)
      .populate("sender", "name email avatar")
      .sort({ createdAt: -1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark video message as read
// @route   PUT /api/video-messages/:id/read
exports.markAsRead = async (req, res) => {
  try {
    const message = await VideoMessage.findByIdAndUpdate(
      req.params.id,
      { isRead: true, readAt: Date.now() },
      { new: true },
    );

    res.json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete video message
// @route   DELETE /api/video-messages/:id
exports.deleteVideoMessage = async (req, res) => {
  try {
    const message = await VideoMessage.findById(req.params.id);

    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    if (message.sender.toString() !== req.userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Delete from S3
    const key = message.videoUrl.split(".amazonaws.com/")[1];
    await deleteFromS3(key);

    await VideoMessage.findByIdAndDelete(req.params.id);
    res.json({ message: "Video message deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
