const mongoose = require('mongoose');

const COMPLAINT_STATUSES = [
  'Submitted',
  'Under Review',
  'Assigned',
  'In Progress',
  'Resolved',
  'Rejected',
  'Reopened',
];

const PRIORITY_LEVELS = ['Low', 'Medium', 'High', 'Critical'];

const progressUpdateSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: COMPLAINT_STATUSES,
      required: true,
    },
    note: {
      type: String,
      required: true,
      trim: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedByName: {
      type: String,
      default: 'System',
    },
    updatedByRole: {
      type: String,
      enum: ['citizen', 'authority', 'admin', 'system'],
      default: 'system',
    },
    attachments: [{ type: String }],
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Complaint title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      required: [true, 'Detailed description is required'],
      trim: true,
      minlength: [15, 'Description must be at least 15 characters'],
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      index: true,
    },
    location: {
      address: {
        type: String,
        required: [true, 'Location address is required'],
        trim: true,
      },
      ward: {
        type: String,
        trim: true,
        default: '',
      },
      landmark: {
        type: String,
        trim: true,
        default: '',
      },
    },
    coordinates: {
      lat: {
        type: Number,
        required: [true, 'Latitude is required'],
        min: -90,
        max: 90,
      },
      lng: {
        type: Number,
        required: [true, 'Longitude is required'],
        min: -180,
        max: 180,
      },
    },
    images: [
      {
        type: String,
      },
    ],
    priority: {
      type: String,
      enum: PRIORITY_LEVELS,
      default: 'Medium',
      index: true,
    },
    status: {
      type: String,
      enum: COMPLAINT_STATUSES,
      default: 'Submitted',
      index: true,
    },
    citizenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    assignedDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
      index: true,
    },
    assignedOfficer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    progressUpdates: [progressUpdateSchema],
    resolutionDetails: {
      summary: { type: String, trim: true, default: '' },
      beforeImages: [{ type: String }],
      afterImages: [{ type: String }],
      resolvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
      },
      resolvedAt: { type: Date, default: null },
    },
    deadlineAt: {
      type: Date,
      index: true,
    },
    isOverdue: {
      type: Boolean,
      default: false,
      index: true,
    },
    escalatedAt: {
      type: Date,
      default: null,
    },
    escalationNote: {
      type: String,
      default: '',
    },
    reopenHistory: [
      {
        reason: { type: String, required: true },
        reopenedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        reopenedAt: { type: Date, default: Date.now },
      },
    ],
    resolvedDate: {
      type: Date,
      default: null,
    },
    aiSuggestedCategory: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

complaintSchema.index({ status: 1, category: 1, priority: 1 });
complaintSchema.index({ 'coordinates.lat': 1, 'coordinates.lng': 1 });
complaintSchema.index({ createdAt: -1 });

complaintSchema.statics.STATUSES = COMPLAINT_STATUSES;
complaintSchema.statics.PRIORITIES = PRIORITY_LEVELS;

module.exports = mongoose.model('Complaint', complaintSchema);
