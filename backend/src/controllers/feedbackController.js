const Feedback = require('../models/Feedback');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');

exports.submitFeedback = async (req, res, next) => {
  try {
    const { complaintId, rating, comments } = req.body;
    if (!complaintId || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Complaint ID and rating (1-5) are required.',
      });
    }

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    if (String(complaint.citizenId) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the citizen who submitted this complaint can submit feedback.',
      });
    }

    if (complaint.status !== 'Resolved') {
      return res.status(400).json({
        success: false,
        message: 'Feedback can only be submitted after the complaint is Resolved.',
      });
    }

    const existing = await Feedback.findOne({ complaintId: complaint._id });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Feedback has already been submitted for this complaint.',
      });
    }

    const feedback = await Feedback.create({
      complaintId: complaint._id,
      citizenId: req.user._id,
      rating: Number(rating),
      comments: comments?.trim() || '',
    });

    if (complaint.assignedOfficer) {
      await Notification.create({
        userId: complaint.assignedOfficer,
        type: 'feedback',
        complaintId: complaint._id,
        complaintCode: complaint.complaintId,
        message: `Citizen rated resolution of ${complaint.complaintId} ${rating}/5 stars.`,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Thank you for your feedback!',
      feedback,
    });
  } catch (err) {
    next(err);
  }
};

exports.getFeedbackForComplaint = async (req, res, next) => {
  try {
    const feedback = await Feedback.findOne({ complaintId: req.params.complaintId })
      .populate('citizenId', 'fullName')
      .lean();
    res.json({ success: true, feedback });
  } catch (err) {
    next(err);
  }
};
