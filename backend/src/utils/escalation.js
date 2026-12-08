const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const User = require('../models/User');
const SystemSetting = require('../models/SystemSetting');

async function runEscalationCheck() {
  const settings = await SystemSetting.getSettings();
  const now = new Date();

  const overdueComplaints = await Complaint.find({
    status: { $in: ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Reopened'] },
    deadlineAt: { $lt: now },
    isOverdue: false,
  });

  if (overdueComplaints.length === 0) {
    return { escalatedCount: 0 };
  }

  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
  let escalatedCount = 0;

  for (const complaint of overdueComplaints) {
    complaint.isOverdue = true;

    if (settings.autoEscalateEnabled) {
      complaint.escalatedAt = now;
      const prevPriority = complaint.priority;
      if (complaint.priority === 'Low') complaint.priority = 'Medium';
      else if (complaint.priority === 'Medium') complaint.priority = 'High';
      else if (complaint.priority === 'High') complaint.priority = 'Critical';

      complaint.escalationNote = `Automatically marked overdue & escalated from ${prevPriority} to ${complaint.priority} after exceeding SLA deadline.`;
      complaint.progressUpdates.push({
        status: complaint.status,
        note: complaint.escalationNote,
        updatedBy: complaint.citizenId,
        updatedByName: 'System Escalation Engine',
        updatedByRole: 'system',
        timestamp: now,
      });

      const notifyTargets = new Set(admins.map((a) => String(a._id)));
      if (complaint.assignedOfficer) {
        notifyTargets.add(String(complaint.assignedOfficer));
      }

      const notifications = Array.from(notifyTargets).map((userId) => ({
        userId,
        type: 'escalation',
        complaintId: complaint._id,
        complaintCode: complaint.complaintId,
        message: `Overdue Alert: Complaint ${complaint.complaintId} (${complaint.title}) exceeded its SLA deadline and was escalated to ${complaint.priority}.`,
      }));

      if (notifications.length > 0) {
        await Notification.insertMany(notifications);
      }
    }

    await complaint.save();
    escalatedCount += 1;
  }

  return { escalatedCount };
}

module.exports = { runEscalationCheck };
