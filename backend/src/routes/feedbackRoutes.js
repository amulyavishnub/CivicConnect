const express = require('express');
const { submitFeedback, getFeedbackForComplaint } = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('citizen'), submitFeedback);
router.get('/complaint/:complaintId', protect, getFeedbackForComplaint);

module.exports = router;
