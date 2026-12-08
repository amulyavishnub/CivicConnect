const Department = require('../models/Department');
const User = require('../models/User');
const Complaint = require('../models/Complaint');

exports.getDepartments = async (_req, res, next) => {
  try {
    const departments = await Department.find()
      .populate('assignedAuthorities', 'fullName email phone designation isActive')
      .sort({ name: 1 })
      .lean();

    const counts = await Complaint.aggregate([
      { $match: { assignedDepartment: { $ne: null } } },
      {
        $group: {
          _id: '$assignedDepartment',
          total: { $sum: 1 },
          resolved: {
            $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] },
          },
          overdue: {
            $sum: { $cond: ['$isOverdue', 1, 0] },
          },
        },
      },
    ]);

    const countMap = new Map(counts.map((c) => [String(c._id), c]));
    const enriched = departments.map((d) => ({
      ...d,
      stats: countMap.get(String(d._id)) || { total: 0, resolved: 0, overdue: 0 },
    }));

    res.json({ success: true, departments: enriched });
  } catch (err) {
    next(err);
  }
};

exports.createDepartment = async (req, res, next) => {
  try {
    const { name, code, description, contactEmail, contactPhone, slaHours } = req.body;
    if (!name || !code || !description) {
      return res.status(400).json({
        success: false,
        message: 'Department name, code, and description are required.',
      });
    }

    const department = await Department.create({
      name,
      code,
      description,
      contactEmail: contactEmail || '',
      contactPhone: contactPhone || '',
      slaHours: slaHours || 72,
    });

    res.status(201).json({
      success: true,
      message: 'Department created successfully.',
      department,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, code, description, contactEmail, contactPhone, slaHours, isActive } = req.body;

    const department = await Department.findById(id);
    if (!department) {
      return res.status(404).json({ success: false, message: 'Department not found.' });
    }

    if (name !== undefined) department.name = name;
    if (code !== undefined) department.code = code;
    if (description !== undefined) department.description = description;
    if (contactEmail !== undefined) department.contactEmail = contactEmail;
    if (contactPhone !== undefined) department.contactPhone = contactPhone;
    if (slaHours !== undefined) department.slaHours = slaHours;
    if (typeof isActive === 'boolean') department.isActive = isActive;

    await department.save();
    res.json({
      success: true,
      message: 'Department updated successfully.',
      department,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const activeCount = await Complaint.countDocuments({
      assignedDepartment: id,
      status: { $nin: ['Resolved', 'Rejected'] },
    });

    if (activeCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete department with ${activeCount} active complaint(s). Reassign them first.`,
      });
    }

    await User.updateMany({ department: id }, { $set: { department: null } });
    const deleted = await Department.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Department not found.' });
    }

    res.json({ success: true, message: 'Department deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
