const Complaint = require('../models/Complaint');
const Category = require('../models/Category');
const Department = require('../models/Department');
const Feedback = require('../models/Feedback');
const Notification = require('../models/Notification');
const SystemSetting = require('../models/SystemSetting');
const User = require('../models/User');
const { generateComplaintId } = require('../utils/complaintId');
const { suggestCategory } = require('../utils/categorize');
const { findSimilarComplaints } = require('../utils/duplicateDetector');
const { runEscalationCheck } = require('../utils/escalation');

function getPrioritySlaHours(settings, priority, categorySla) {
  const map = settings?.slaHoursByPriority || {};
  if (priority && map[priority]) return map[priority];
  return categorySla || 72;
}

function buildUploadedImageUrls(files = []) {
  return files.map((file) => `/uploads/${file.filename}`);
}

exports.suggestCategoryHandler = async (req, res, next) => {
  try {
    const { title = '', description = '' } = req.body;
    const categories = await Category.find({ isActive: true }).select('name').lean();
    const names = categories.map((c) => c.name);
    const suggestion = await suggestCategory(title, description, names);
    res.json({ success: true, suggestion });
  } catch (err) {
    next(err);
  }
};

exports.checkDuplicatesHandler = async (req, res, next) => {
  try {
    const { category, lat, lng, title, description } = req.body;
    const similarComplaints = await findSimilarComplaints({
      category,
      lat,
      lng,
      title,
      description,
    });
    res.json({
      success: true,
      hasDuplicates: similarComplaints.length > 0,
      similarComplaints,
    });
  } catch (err) {
    next(err);
  }
};

exports.createComplaint = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      address,
      ward,
      landmark,
      lat,
      lng,
      priority,
    } = req.body;

    if (!title || !description || !category || !address || lat === undefined || lng === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, category, address, and map coordinates are required.',
      });
    }

    const latNum = Number(lat);
    const lngNum = Number(lng);
    if (Number.isNaN(latNum) || Number.isNaN(lngNum)) {
      return res.status(400).json({
        success: false,
        message: 'Valid numeric coordinates (lat, lng) are required.',
      });
    }

    const settings = await SystemSetting.getSettings();
    const categoryDoc = await Category.findOne({ name: category });
    const chosenPriority = Complaint.PRIORITIES.includes(priority)
      ? priority
      : categoryDoc?.defaultPriority || 'Medium';

    const slaHours = getPrioritySlaHours(settings, chosenPriority, categoryDoc?.slaHours);
    const deadlineAt = new Date(Date.now() + slaHours * 60 * 60 * 1000);

    const images = buildUploadedImageUrls(req.files);
    const aiResult = await suggestCategory(title, description, categoryDoc ? [categoryDoc.name] : []);

    let complaintId = generateComplaintId();
    while (await Complaint.exists({ complaintId })) {
      complaintId = generateComplaintId();
    }

    const complaint = await Complaint.create({
      complaintId,
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      location: {
        address: address.trim(),
        ward: ward ? ward.trim() : '',
        landmark: landmark ? landmark.trim() : '',
      },
      coordinates: { lat: latNum, lng: lngNum },
      images,
      priority: chosenPriority,
      status: 'Submitted',
      citizenId: req.user._id,
      deadlineAt,
      aiSuggestedCategory: aiResult.category,
      resolutionDetails: {
        beforeImages: images,
        afterImages: [],
      },
      progressUpdates: [
        {
          status: 'Submitted',
          note: 'Complaint submitted by citizen and logged into CivicConnect.',
          updatedBy: req.user._id,
          updatedByName: req.user.fullName,
          updatedByRole: req.user.role,
          timestamp: new Date(),
        },
      ],
    });

    const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
    const notifications = [
      {
        userId: req.user._id,
        type: 'submission',
        complaintId: complaint._id,
        complaintCode: complaint.complaintId,
        message: `Your complaint ${complaint.complaintId} ("${complaint.title}") has been submitted and is awaiting review.`,
      },
      ...admins.map((admin) => ({
        userId: admin._id,
        type: 'submission',
        complaintId: complaint._id,
        complaintCode: complaint.complaintId,
        message: `New ${complaint.priority} priority complaint ${complaint.complaintId} reported in ${complaint.category}.`,
      })),
    ];
    await Notification.insertMany(notifications);

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully.',
      complaint,
    });
  } catch (err) {
    next(err);
  }
};

exports.getComplaints = async (req, res, next) => {
  try {
    const { status, category, priority, department, isOverdue, search, page = 1, limit = 50 } = req.query;
    const filter = {};

    if (req.user.role === 'citizen') {
      filter.citizenId = req.user._id;
    } else if (req.user.role === 'authority') {
      const deptId = req.user.department?._id || req.user.department;
      filter.$or = [{ assignedOfficer: req.user._id }];
      if (deptId) {
        filter.$or.push({ assignedDepartment: deptId });
      }
    }

    if (status && status !== 'All') filter.status = status;
    if (category && category !== 'All') filter.category = category;
    if (priority && priority !== 'All') filter.priority = priority;
    if (department && department !== 'All' && req.user.role === 'admin') {
      filter.assignedDepartment = department;
    }
    if (isOverdue === 'true') filter.isOverdue = true;
    if (search) {
      const searchCond = [
        { complaintId: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { 'location.address': { $regex: search, $options: 'i' } },
        { 'location.ward': { $regex: search, $options: 'i' } },
      ];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchCond }];
        delete filter.$or;
      } else {
        filter.$or = searchCond;
      }
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

    const [complaints, total] = await Promise.all([
      Complaint.find(filter)
        .populate('citizenId', 'fullName email phone')
        .populate('assignedDepartment', 'name code')
        .populate('assignedOfficer', 'fullName email designation')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Complaint.countDocuments(filter),
    ]);

    res.json({
      success: true,
      complaints,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getPublicComplaints = async (req, res, next) => {
  try {
    const { status, category, priority, search } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (category && category !== 'All') filter.category = category;
    if (priority && priority !== 'All') filter.priority = priority;
    if (search) {
      filter.$or = [
        { complaintId: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { 'location.address': { $regex: search, $options: 'i' } },
        { 'location.ward': { $regex: search, $options: 'i' } },
      ];
    }

    const complaints = await Complaint.find(filter)
      .select(
        'complaintId title description category location coordinates priority status images resolutionDetails.afterImages resolutionDetails.summary assignedDepartment createdAt resolvedDate isOverdue'
      )
      .populate('assignedDepartment', 'name code')
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    res.json({ success: true, complaints });
  } catch (err) {
    next(err);
  }
};

exports.trackComplaintPublic = async (req, res, next) => {
  try {
    const { identifier } = req.params;
    const query = identifier.toUpperCase().startsWith('CC-')
      ? { complaintId: identifier.toUpperCase() }
      : { _id: identifier };

    const complaint = await Complaint.findOne(query)
      .select(
        'complaintId title description category location coordinates priority status images progressUpdates resolutionDetails deadlineAt isOverdue createdAt updatedAt resolvedDate assignedDepartment assignedOfficer'
      )
      .populate('assignedDepartment', 'name code')
      .populate('assignedOfficer', 'fullName designation')
      .lean();

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'No complaint found with that Complaint ID.',
      });
    }

    const feedback = await Feedback.findOne({ complaintId: complaint._id })
      .select('rating comments createdAt')
      .lean();

    res.json({ success: true, complaint, feedback });
  } catch (err) {
    next(err);
  }
};

exports.getComplaintById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = id.toUpperCase().startsWith('CC-') ? { complaintId: id.toUpperCase() } : { _id: id };

    const complaint = await Complaint.findOne(query)
      .populate('citizenId', 'fullName email phone address')
      .populate('assignedDepartment', 'name code contactEmail')
      .populate('assignedOfficer', 'fullName email phone designation')
      .populate('resolutionDetails.resolvedBy', 'fullName designation');

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    if (req.user.role === 'citizen' && String(complaint.citizenId._id) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view another citizen’s private complaint details.',
      });
    }

    if (req.user.role === 'authority') {
      const userDeptId = req.user.department?._id || req.user.department;
      const sameDept = complaint.assignedDepartment && String(complaint.assignedDepartment._id) === String(userDeptId);
      const sameOfficer = complaint.assignedOfficer && String(complaint.assignedOfficer._id) === String(req.user._id);
      if (!sameDept && !sameOfficer) {
        return res.status(403).json({
          success: false,
          message: 'This complaint is not assigned to your department.',
        });
      }
    }

    const feedback = await Feedback.findOne({ complaintId: complaint._id }).lean();
    res.json({ success: true, complaint, feedback });
  } catch (err) {
    next(err);
  }
};

exports.assignComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { departmentId, officerId, priority, note, status } = req.body;

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    let deptDoc = null;
    if (departmentId) {
      deptDoc = await Department.findById(departmentId);
      if (!deptDoc) {
        return res.status(404).json({ success: false, message: 'Selected department not found.' });
      }
      complaint.assignedDepartment = deptDoc._id;
    }

    let officerDoc = null;
    if (officerId) {
      officerDoc = await User.findOne({ _id: officerId, role: 'authority' });
      if (!officerDoc) {
        return res.status(404).json({ success: false, message: 'Selected authority officer not found.' });
      }
      complaint.assignedOfficer = officerDoc._id;
      if (!complaint.assignedDepartment && officerDoc.department) {
        complaint.assignedDepartment = officerDoc.department;
      }
    }

    if (priority && Complaint.PRIORITIES.includes(priority)) {
      complaint.priority = priority;
      const settings = await SystemSetting.getSettings();
      const slaHours = getPrioritySlaHours(settings, priority);
      complaint.deadlineAt = new Date(complaint.createdAt.getTime() + slaHours * 60 * 60 * 1000);
    }

    const nextStatus = status && ['Under Review', 'Assigned'].includes(status)
      ? status
      : deptDoc || officerDoc
        ? 'Assigned'
        : 'Under Review';

    complaint.status = nextStatus;
    const updateNote =
      note?.trim() ||
      (deptDoc
        ? `Assigned to ${deptDoc.name}${officerDoc ? ` (Officer: ${officerDoc.fullName})` : ''}.`
        : 'Complaint marked Under Review by Administrator.');

    complaint.progressUpdates.push({
      status: nextStatus,
      note: updateNote,
      updatedBy: req.user._id,
      updatedByName: req.user.fullName,
      updatedByRole: 'admin',
      timestamp: new Date(),
    });

    await complaint.save();

    const notifications = [
      {
        userId: complaint.citizenId,
        type: 'assignment',
        complaintId: complaint._id,
        complaintCode: complaint.complaintId,
        message: `Update on ${complaint.complaintId}: ${updateNote}`,
      },
    ];

    if (officerDoc) {
      notifications.push({
        userId: officerDoc._id,
        type: 'assignment',
        complaintId: complaint._id,
        complaintCode: complaint.complaintId,
        message: `You have been assigned complaint ${complaint.complaintId} (${complaint.title}) [${complaint.priority}].`,
      });
    } else if (deptDoc && deptDoc.assignedAuthorities?.length) {
      for (const authId of deptDoc.assignedAuthorities) {
        notifications.push({
          userId: authId,
          type: 'assignment',
          complaintId: complaint._id,
          complaintCode: complaint.complaintId,
          message: `New complaint ${complaint.complaintId} assigned to ${deptDoc.name}.`,
        });
      }
    }

    await Notification.insertMany(notifications);

    const populated = await Complaint.findById(complaint._id)
      .populate('citizenId', 'fullName email phone')
      .populate('assignedDepartment', 'name code')
      .populate('assignedOfficer', 'fullName email designation');

    res.json({
      success: true,
      message: 'Complaint assignment updated.',
      complaint: populated,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateComplaintStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, note, resolutionSummary } = req.body;

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    if (req.user.role === 'authority') {
      const userDeptId = req.user.department?._id || req.user.department;
      const sameDept = complaint.assignedDepartment && String(complaint.assignedDepartment) === String(userDeptId);
      const sameOfficer = complaint.assignedOfficer && String(complaint.assignedOfficer) === String(req.user._id);
      if (!sameDept && !sameOfficer) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only process complaints assigned to your department.',
        });
      }
    }

    const allowedByAuthorityOrAdmin = ['Under Review', 'Assigned', 'In Progress', 'Resolved', 'Rejected'];
    if (!status || !allowedByAuthorityOrAdmin.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value.',
      });
    }

    const uploadedUrls = buildUploadedImageUrls(req.files);
    complaint.status = status;

    if (req.user.role === 'authority' && !complaint.assignedOfficer) {
      complaint.assignedOfficer = req.user._id;
    }

    if (status === 'Resolved') {
      const now = new Date();
      complaint.resolvedDate = now;
      complaint.isOverdue = false;
      complaint.resolutionDetails = {
        summary: resolutionSummary?.trim() || note?.trim() || 'Issue verified and resolved by municipal team.',
        beforeImages: complaint.images,
        afterImages: [
          ...(complaint.resolutionDetails?.afterImages || []),
          ...uploadedUrls,
        ],
        resolvedBy: req.user._id,
        resolvedAt: now,
      };
    } else if (uploadedUrls.length > 0) {
      complaint.resolutionDetails = complaint.resolutionDetails || { beforeImages: complaint.images, afterImages: [] };
      complaint.resolutionDetails.afterImages.push(...uploadedUrls);
    }

    const progressNote =
      note?.trim() ||
      (status === 'In Progress'
        ? 'Field inspection initiated and work is in progress.'
        : status === 'Resolved'
          ? complaint.resolutionDetails.summary
          : `Status updated to ${status}.`);

    complaint.progressUpdates.push({
      status,
      note: progressNote,
      updatedBy: req.user._id,
      updatedByName: req.user.fullName,
      updatedByRole: req.user.role,
      attachments: uploadedUrls,
      timestamp: new Date(),
    });

    await complaint.save();

    await Notification.create({
      userId: complaint.citizenId,
      type: status === 'Resolved' ? 'resolution' : 'status_update',
      complaintId: complaint._id,
      complaintCode: complaint.complaintId,
      message:
        status === 'Resolved'
          ? `Good news! Complaint ${complaint.complaintId} has been marked Resolved. Please review the resolution details and share your feedback.`
          : `Complaint ${complaint.complaintId} status changed to "${status}": ${progressNote}`,
    });

    const populated = await Complaint.findById(complaint._id)
      .populate('citizenId', 'fullName email phone')
      .populate('assignedDepartment', 'name code')
      .populate('assignedOfficer', 'fullName email designation')
      .populate('resolutionDetails.resolvedBy', 'fullName designation');

    res.json({
      success: true,
      message: `Complaint status updated to ${status}.`,
      complaint: populated,
    });
  } catch (err) {
    next(err);
  }
};

exports.reopenComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!reason || reason.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid reason (at least 10 characters) to reopen this complaint.',
      });
    }

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    if (req.user.role === 'citizen' && String(complaint.citizenId) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the citizen who submitted this complaint can reopen it.',
      });
    }

    if (!['Resolved', 'Rejected'].includes(complaint.status)) {
      return res.status(400).json({
        success: false,
        message: 'Only Resolved or Rejected complaints can be reopened.',
      });
    }

    complaint.status = 'Reopened';
    complaint.resolvedDate = null;
    complaint.isOverdue = false;
    complaint.deadlineAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
    complaint.reopenHistory.push({
      reason: reason.trim(),
      reopenedBy: req.user._id,
      reopenedAt: new Date(),
    });
    complaint.progressUpdates.push({
      status: 'Reopened',
      note: `Complaint reopened by ${req.user.fullName}: ${reason.trim()}`,
      updatedBy: req.user._id,
      updatedByName: req.user.fullName,
      updatedByRole: req.user.role,
      timestamp: new Date(),
    });

    await complaint.save();

    const notifyTargets = new Set();
    const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
    admins.forEach((a) => notifyTargets.add(String(a._id)));
    if (complaint.assignedOfficer) notifyTargets.add(String(complaint.assignedOfficer));

    const notifications = Array.from(notifyTargets).map((userId) => ({
      userId,
      type: 'reopen',
      complaintId: complaint._id,
      complaintCode: complaint.complaintId,
      message: `Complaint ${complaint.complaintId} was reopened by citizen. Reason: ${reason.trim()}`,
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    res.json({
      success: true,
      message: 'Complaint reopened successfully.',
      complaint,
    });
  } catch (err) {
    next(err);
  }
};

exports.triggerEscalationCheck = async (_req, res, next) => {
  try {
    const result = await runEscalationCheck();
    res.json({
      success: true,
      message: `Escalation check complete. ${result.escalatedCount} complaint(s) escalated.`,
      ...result,
    });
  } catch (err) {
    next(err);
  }
};
