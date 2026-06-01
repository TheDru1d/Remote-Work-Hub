const User = require('../models/User');
const Team = require('../models/Team');
const Channel = require('../models/Channel');

// @desc    Get all users
// @route   GET /api/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('teams');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user status
// @route   PUT /api/users/:id/status
exports.updateUserStatus = async (req, res) => {
  try {
    const { status, statusMessage } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        status,
        statusMessage,
        lastSeen: Date.now(),
      },
      { new: true }
    );

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get team availability
// @route   GET /api/users/team/:teamId/availability
exports.getTeamAvailability = async (req, res) => {
  try {
    const team = await Team.findById(req.params.teamId)
      .populate('members.user', 'name email status statusMessage lastSeen workingHours');

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    const availability = team.members.map((member) => ({
      userId: member.user._id,
      name: member.user.name,
      email: member.user.email,
      status: member.user.status,
      statusMessage: member.user.statusMessage,
      lastSeen: member.user.lastSeen,
      workingHours: member.user.workingHours,
    }));

    res.json(availability);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Search users
// @route   GET /api/users/search
exports.searchUsers = async (req, res) => {
  try {
    const { query } = req.query;
    const users = await User.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
      ],
    }).select('-password');

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
