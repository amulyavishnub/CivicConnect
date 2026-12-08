const mongoose = require('mongoose');

const systemSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'global',
      unique: true,
    },
    duplicateRadiusMeters: {
      type: Number,
      default: 350,
      min: 50,
      max: 5000,
    },
    autoEscalateEnabled: {
      type: Boolean,
      default: true,
    },
    slaHoursByPriority: {
      Critical: { type: Number, default: 12 },
      High: { type: Number, default: 24 },
      Medium: { type: Number, default: 72 },
      Low: { type: Number, default: 120 },
    },
    maxImagesPerUpload: {
      type: Number,
      default: 5,
      min: 1,
      max: 10,
    },
    smartCategorizationEnabled: {
      type: Boolean,
      default: true,
    },
    platformName: {
      type: String,
      default: 'CivicConnect Municipal Portal',
    },
    supportEmail: {
      type: String,
      default: 'support@civicconnect.gov',
    },
  },
  { timestamps: true }
);

systemSettingSchema.statics.getSettings = async function getSettings() {
  let doc = await this.findOne({ key: 'global' });
  if (!doc) {
    doc = await this.create({ key: 'global' });
  }
  return doc;
};

module.exports = mongoose.model('SystemSetting', systemSettingSchema);
