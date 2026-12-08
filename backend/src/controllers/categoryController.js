const Category = require('../models/Category');

exports.getCategories = async (_req, res, next) => {
  try {
    const categories = await Category.find()
      .populate('defaultDepartment', 'name code')
      .sort({ name: 1 })
      .lean();
    res.json({ success: true, categories });
  } catch (err) {
    next(err);
  }
};

exports.createCategory = async (req, res, next) => {
  try {
    const { name, description, defaultDepartment, defaultPriority, slaHours, color, icon } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }

    const category = await Category.create({
      name,
      description: description || '',
      defaultDepartment: defaultDepartment || null,
      defaultPriority: defaultPriority || 'Medium',
      slaHours: slaHours || 72,
      color: color || '#0d9488',
      icon: icon || 'AlertCircle',
    });

    await category.populate('defaultDepartment', 'name code');
    res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      category,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const category = await Category.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    }).populate('defaultDepartment', 'name code');

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    res.json({
      success: true,
      message: 'Category updated successfully.',
      category,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }
    res.json({ success: true, message: 'Category deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
