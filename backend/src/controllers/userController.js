const User = require('../models/User');
const Department = require('../models/Department');
const Complaint = require('../models/Complaint');

exports.getUsers = async (req, res, next) => {
  try {
    const { role, search, department } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (department) filter.department = department;
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(filter)
      .populate('department', 'name code')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, users });
  } catch (err) {
    next(err);
  }
};

exports.createAuthorityOrUser = async (req, res, next) => {
  try {
    const { fullName, email, password, phone, role, address, department, designation } = req.body;
    if (!fullName || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, password, and phone are required.',
      });
    }

    const validRole = ['citizen', 'authority', 'admin'].includes(role) ? role : 'authority';
    const user = await User.create({
      fullName,
      email,
      password,
      phone,
      role: validRole,
      address: address || '',
      department: validRole === 'authority' && department ? department : null,
      designation: designation || '',
    });

    if (validRole === 'authority' && department) {
      await Department.findByIdAndUpdate(department, {
        $addToSet: { assignedAuthorities: user._id },
      });
    }

    await user.populate('department', 'name code');
    res.status(201).json({
      success: true,
      message: `${validRole.charAt(0).toUpperCase() + validRole.slice(1)} account created.`,
      user: user.toSafeJSON(),
    });
  } catch (err) {
    next(err);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { fullName, phone, role, address, department, designation, isActive } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const prevDept = user.department ? String(user.department) : null;

    if (fullName !== undefined) user.fullName = fullName;
    if (phone !== undefined) user.phone = phone;
    if (address !== undefined) user.address = address;
    if (designation !== undefined) user.designation = designation;
    if (typeof isActive === 'boolean') user.isActive = isActive;
    if (role && ['citizen', 'authority', 'admin'].includes(role)) {
      user.role = role;
    }
    if (department !== undefined) {
      user.department = department || null;
    }

    await user.save();

    if (prevDept && prevDept !== String(user.department || '')) {
      await Department.findByIdAndUpdate(prevDept, {
        $pull: { assignedAuthorities: user._id },
      });
    }
    if (user.role === 'authority' && user.department) {
      await Department.findByIdAndUpdate(user.department, {
        $addToSet: { assignedAuthorities: user._id },
      });
    }

    await user.populate('department', 'name code');
    res.json({
      success: true,
      message: 'User updated successfully.',
      user: user.toSafeJSON(),
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (String(req.user._id) === id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own administrator account.',
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const activeComplaints = await Complaint.countDocuments({
      $or: [{ citizenId: id }, { assignedOfficer: id }],
      status: { $nin: ['Resolved', 'Rejected'] },
    });

    if (activeComplaints > 0) {
      user.isActive = false;
      await user.save();
      return res.json({
        success: true,
        message: 'User has active complaints and was deactivated instead of permanently deleted.',
        deactivated: true,
      });
    }

    if (user.department) {
      await Department.findByIdAndUpdate(user.department, {
        $pull: { assignedAuthorities: user._id },
      });
    }

    await user.deleteOne();
    res.json({ success: true, message: 'User removed successfully.' });
  } catch (err) {
    next(err);
  }
};
