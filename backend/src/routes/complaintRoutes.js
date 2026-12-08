const express = require('express');
const {
  suggestCategoryHandler,
  checkDuplicatesHandler,
  createComplaint,
  getComplaints,
  getPublicComplaints,
  trackComplaintPublic,
  getComplaintById,
  assignComplaint,
  updateComplaintStatus,
  reopenComplaint,
  triggerEscalationCheck,
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

// Public routes (no sensitive citizen data exposed)
router.get('/public', getPublicComplaints);
router.get('/track/:identifier', trackComplaintPublic);

// Protected routes
router.use(protect);
router.post('/suggest-category', suggestCategoryHandler);
router.post('/check-duplicates', checkDuplicatesHandler);
router.post('/escalate', authorize('admin'), triggerEscalationCheck);

router.get('/', getComplaints);
router.post('/', authorize('citizen', 'admin'), upload.array('images', 5), createComplaint);
router.get('/:id', getComplaintById);
router.put('/:id/assign', authorize('admin'), assignComplaint);
router.put('/:id/status', authorize('authority', 'admin'), upload.array('images', 5), updateComplaintStatus);
router.post('/:id/reopen', authorize('citizen', 'admin'), reopenComplaint);

module.exports = router;
