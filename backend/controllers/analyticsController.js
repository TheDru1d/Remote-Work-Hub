const Analytics = require('../models/Analytics');
const Meeting = require('../models/Meeting');
const Message = require('../models/Message');
const User = require('../models/User');

// @desc    Get user analytics
// @route   GET /api/analytics/user/:userId
exports.getUserAnalytics = async (req, res) => {
  try {
    const userId = req.params.userId || req.userId;
    const { startDate, endDate } = req.query;

    let query = { user: userId };
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const analytics = await Analytics.find(query).sort({ date: -1 });
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get team analytics
// @route   GET /api/analytics/team/:teamId
exports.getTeamAnalytics = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { startDate, endDate } = req.query;

    let query = {};
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const analytics = await Analytics.find(query)
      .populate('user', 'name email')
      .sort({ date: -1 });

    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Record activity
// @route   POST /api/analytics/activity
exports.recordActivity = async (req, res) => {
  try {
    const { type, duration } = req.body;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let analytics = await Analytics.findOne({
      user: req.userId,
      date: today,
    });

    if (!analytics) {
      analytics = new Analytics({
        user: req.userId,
        date: today,
      });
    }

    // Update metrics based on activity type
    switch (type) {
      case 'call':
        analytics.metrics.videoCallsCount += 1;
        analytics.metrics.videoCallDuration += duration || 0;
        break;
      case 'message':
        analytics.metrics.messagesCount += 1;
        break;
      case 'async_video':
        analytics.metrics.asyncVideoMessagesCount += 1;
        break;
      case 'meeting':
        analytics.metrics.meetingsAttended += 1;
        break;
      case 'screen_share':
        analytics.metrics.screenShareDuration += duration || 0;
        break;
    }

    analytics.activities.push({
      type,
      timestamp: new Date(),
      duration,
    });

    await analytics.save();
    res.status(201).json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get productivity summary
// @route   GET /api/analytics/summary
exports.getProductivitySummary = async (req, res) => {
  try {
    const userId = req.userId;
    const days = parseInt(req.query.days) || 7;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const analytics = await Analytics.find({
      user: userId,
      date: { $gte: startDate },
    });

    const summary = {
      totalVideoCallsDuration: 0,
      totalVideoCallsCount: 0,
      totalMessages: 0,
      totalAsyncVideos: 0,
      totalMeetings: 0,
      totalScreenShareDuration: 0,
      averageProductiveHoursPerDay: 0,
    };

    analytics.forEach((record) => {
      summary.totalVideoCallsDuration += record.metrics.videoCallDuration;
      summary.totalVideoCallsCount += record.metrics.videoCallsCount;
      summary.totalMessages += record.metrics.messagesCount;
      summary.totalAsyncVideos += record.metrics.asyncVideoMessagesCount;
      summary.totalMeetings += record.metrics.meetingsAttended;
      summary.totalScreenShareDuration += record.metrics.screenShareDuration;
    });

    summary.averageProductiveHoursPerDay = analytics.length > 0 
      ? (summary.totalVideoCallsDuration + summary.totalScreenShareDuration) / analytics.length / 60 
      : 0;

    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
