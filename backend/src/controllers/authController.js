const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

exports.register = async (req, res, next) => {
  try {
    const { fullName, email, password, phone, address } = req.body;

    if (!fullName || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, password, and phone number are required.',
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    // Public registration strictly creates citizen accounts
    const user = await User.create({
      fullName,
      email,
      password,
      phone,
      address: address || '',
      role: 'citizen',
    });

    const token = signToken(user);
    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user: user.toSafeJSON(),
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })
      .select('+password')
      .populate('department', 'name code');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account is currently inactive. Please contact the administrator.',
      });
    }

    const token = signToken(user);
    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: user.toSafeJSON(),
    });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res) => {
  res.json({
    success: true,
    user: req.user.toSafeJSON(),
  });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { fullName, phone, address, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (fullName) user.fullName = fullName;
    if (phone) user.phone = phone;
    if (address !== undefined) user.address = address;

    if (newPassword) {
      if (!currentPassword || !(await user.comparePassword(currentPassword))) {
        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect.',
        });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters.',
        });
      }
      user.password = newPassword;
    }

    await user.save();
    await user.populate('department', 'name code');

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toSafeJSON(),
    });
  } catch (err) {
    next(err);
  }
};
