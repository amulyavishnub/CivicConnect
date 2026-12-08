const SystemSetting = require('../models/SystemSetting');

exports.getSettings = async (_req, res, next) => {
  try {
    const settings = await SystemSetting.getSettings();
    res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
};

exports.updateSettings = async (req, res, next) => {
  try {
    const settings = await SystemSetting.getSettings();
    const {
      duplicateRadiusMeters,
      autoEscalateEnabled,
      slaHoursByPriority,
      maxImagesPerUpload,
      smartCategorizationEnabled,
      platformName,
      supportEmail,
    } = req.body;

    if (duplicateRadiusMeters !== undefined) settings.duplicateRadiusMeters = duplicateRadiusMeters;
    if (typeof autoEscalateEnabled === 'boolean') settings.autoEscalateEnabled = autoEscalateEnabled;
    if (slaHoursByPriority) {
      settings.slaHoursByPriority = {
        ...settings.slaHoursByPriority.toObject(),
        ...slaHoursByPriority,
      };
    }
    if (maxImagesPerUpload !== undefined) settings.maxImagesPerUpload = maxImagesPerUpload;
    if (typeof smartCategorizationEnabled === 'boolean') {
      settings.smartCategorizationEnabled = smartCategorizationEnabled;
    }
    if (platformName !== undefined) settings.platformName = platformName;
    if (supportEmail !== undefined) settings.supportEmail = supportEmail;

    await settings.save();
    res.json({
      success: true,
      message: 'System settings updated successfully.',
      settings,
    });
  } catch (err) {
    next(err);
  }
};
