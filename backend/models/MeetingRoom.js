const mongoose = require('mongoose');

const meetingRoomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  description: {
    type: String,
    default: '',
  },
  capacity: {
    type: Number,
    default: 50,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  currentParticipants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  settings: {
    allowScreenShare: { type: Boolean, default: true },
    allowRecording: { type: Boolean, default: true },
    allowChat: { type: Boolean, default: true },
    requirePassword: { type: Boolean, default: false },
    password: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('MeetingRoom', meetingRoomSchema);
