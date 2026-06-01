const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  metrics: {
    videoCallsCount: { type: Number, default: 0 },
    videoCallDuration: { type: Number, default: 0 }, // in minutes
    messagesCount: { type: Number, default: 0 },
    asyncVideoMessagesCount: { type: Number, default: 0 },
    meetingsAttended: { type: Number, default: 0 },
    screenShareDuration: { type: Number, default: 0 }, // in minutes
    productiveHours: { type: Number, default: 0 },
  },
  activities: [{
    type: {
      type: String,
      enum: ['call', 'message', 'meeting', 'screen_share', 'status_change'],
    },
    timestamp: Date,
    duration: Number,
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Analytics', analyticsSchema);
