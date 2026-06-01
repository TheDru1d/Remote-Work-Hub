const Meeting = require('../models/Meeting');
const User = require('../models/User');
const { sendMeetingInvitation } = require('../utils/email');

// @desc    Create a new meeting
// @route   POST /api/meetings
exports.createMeeting = async (req, res) => {
  try {
    const { title, description, scheduledStart, scheduledEnd, participants, room } = req.body;
    
    const meeting = new Meeting({
      title,
      description,
      organizer: req.userId,
      scheduledStart,
      scheduledEnd,
      room,
      participants: participants.map((userId) => ({ user: userId })),
    });

    await meeting.save();
    await meeting.populate('organizer', 'name email');

    // Send invitations
    for (const participantId of participants) {
      const user = await User.findById(participantId);
      if (user) {
        await sendMeetingInvitation(user.email, title, scheduledStart);
      }
    }

    res.status(201).json(meeting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all meetings
// @route   GET /api/meetings
exports.getMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find()
      .populate('organizer', 'name email')
      .populate('participants.user', 'name email')
      .sort({ scheduledStart: -1 });

    res.json(meetings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user meetings
// @route   GET /api/meetings/user/:userId
exports.getUserMeetings = async (req, res) => {
  try {
    const userId = req.params.userId || req.userId;
    
    const meetings = await Meeting.find({
      $or: [
        { organizer: userId },
        { 'participants.user': userId },
      ],
    })
      .populate('organizer', 'name email')
      .populate('participants.user', 'name email')
      .sort({ scheduledStart: -1 });

    res.json(meetings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update meeting status
// @route   PUT /api/meetings/:id/status
exports.updateMeetingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const meeting = await Meeting.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true }
    );

    res.json(meeting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Join meeting
// @route   POST /api/meetings/:id/join
exports.joinMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const participant = meeting.participants.find((p) => p.user.toString() === req.userId);
    
    if (!participant) {
      meeting.participants.push({ user: req.userId, joinedAt: Date.now() });
    } else {
      participant.joinedAt = Date.now();
      participant.leftAt = undefined;
    }

    await meeting.save();
    res.json(meeting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Leave meeting
// @route   POST /api/meetings/:id/leave
exports.leaveMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const participant = meeting.participants.find((p) => p.user.toString() === req.userId);
    
    if (participant) {
      participant.leftAt = Date.now();
      if (participant.joinedAt) {
        participant.duration = (participant.leftAt - participant.joinedAt) / 1000 / 60; // in minutes
      }
    }

    await meeting.save();
    res.json(meeting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete meeting
// @route   DELETE /api/meetings/:id
exports.deleteMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    if (meeting.organizer.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this meeting' });
    }

    await Meeting.findByIdAndDelete(req.params.id);
    res.json({ message: 'Meeting deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
