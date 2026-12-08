const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const Feedback = require('../models/Feedback');
const User = require('../models/User');

function calculateAverageResolutionHours(resolvedDocs) {
  if (!resolvedDocs.length) return 0;
  const totalHours = resolvedDocs.reduce((acc, item) => {
    const start = new Date(item.createdAt).getTime();
    const end = new Date(item.resolvedDate).getTime();
    return acc + Math.max(0, (end - start) / (1000 * 60 * 60));
  }, 0);
  return Number((totalHours / resolvedDocs.length).toFixed(1));
}

exports.getPublicStats = async (_req, res, next) => {
  try {
    const [totalComplaints, resolvedComplaints, activeDepartments, citizenCount, avgRatingAgg, resolvedDocs] =
      await Promise.all([
        Complaint.countDocuments(),
        Complaint.countDocuments({ status: 'Resolved' }),
        Department.countDocuments({ isActive: true }),
        User.countDocuments({ role: 'citizen', isActive: true }),
        Feedback.aggregate([{ $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }]),
        Complaint.find({ status: 'Resolved', resolvedDate: { $ne: null } })
          .select('createdAt resolvedDate')
          .lean(),
      ]);

    const resolutionRate = totalComplaints
      ? Number(((resolvedComplaints / totalComplaints) * 100).toFixed(1))
      : 0;

    res.json({
      success: true,
      stats: {
        totalComplaints,
        resolvedComplaints,
        activeDepartments,
        registeredCitizens: citizenCount,
        resolutionRate,
        avgResolutionHours: calculateAverageResolutionHours(resolvedDocs),
        avgRating: avgRatingAgg[0]?.avg ? Number(avgRatingAgg[0].avg.toFixed(1)) : 0,
        feedbackCount: avgRatingAgg[0]?.count || 0,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getDashboardAnalytics = async (req, res, next) => {
  try {
    const role = req.user.role;

    if (role === 'citizen') {
      const userId = req.user._id;
      const myComplaints = await Complaint.find({ citizenId: userId })
        .populate('assignedDepartment', 'name code')
        .sort({ createdAt: -1 })
        .lean();

      const total = myComplaints.length;
      const pending = myComplaints.filter((c) => ['Submitted', 'Under Review', 'Assigned', 'Reopened'].includes(c.status)).length;
      const inProgress = myComplaints.filter((c) => c.status === 'In Progress').length;
      const resolved = myComplaints.filter((c) => c.status === 'Resolved').length;

      return res.json({
        success: true,
        summary: { total, pending, inProgress, resolved },
        recentComplaints: myComplaints.slice(0, 6),
      });
    }

    if (role === 'authority') {
      const deptId = req.user.department?._id || req.user.department;
      const matchFilter = {
        $or: [{ assignedOfficer: req.user._id }],
      };
      if (deptId) matchFilter.$or.push({ assignedDepartment: deptId });

      const complaints = await Complaint.find(matchFilter)
        .populate('citizenId', 'fullName')
        .sort({ createdAt: -1 })
        .lean();

      const assigned = complaints.length;
      const newCount = complaints.filter((c) => c.status === 'Assigned' || c.status === 'Submitted').length;
      const pending = complaints.filter((c) => ['Assigned', 'Under Review', 'In Progress', 'Reopened'].includes(c.status)).length;
      const resolved = complaints.filter((c) => c.status === 'Resolved').length;
      const overdue = complaints.filter((c) => c.isOverdue && c.status !== 'Resolved').length;
      const resolvedDocs = complaints.filter((c) => c.status === 'Resolved' && c.resolvedDate);

      const categoryMap = {};
      for (const c of complaints) {
        categoryMap[c.category] = (categoryMap[c.category] || 0) + 1;
      }

      return res.json({
        success: true,
        summary: {
          assigned,
          newComplaints: newCount,
          pending,
          resolved,
          overdue,
          resolutionRate: assigned ? Number(((resolved / assigned) * 100).toFixed(1)) : 0,
          avgResolutionHours: calculateAverageResolutionHours(resolvedDocs),
        },
        categoryBreakdown: Object.entries(categoryMap).map(([name, count]) => ({ name, count })),
        recentComplaints: complaints.slice(0, 8),
      });
    }

    // Admin comprehensive analytics
    const [allComplaints, departments, feedbacks] = await Promise.all([
      Complaint.find()
        .populate('assignedDepartment', 'name code')
        .populate('assignedOfficer', 'fullName')
        .lean(),
      Department.find().lean(),
      Feedback.find().lean(),
    ]);

    const total = allComplaints.length;
    const pending = allComplaints.filter((c) => ['Submitted', 'Under Review', 'Assigned'].includes(c.status)).length;
    const inProgress = allComplaints.filter((c) => c.status === 'In Progress').length;
    const resolved = allComplaints.filter((c) => c.status === 'Resolved').length;
    const reopened = allComplaints.filter((c) => c.status === 'Reopened').length;
    const critical = allComplaints.filter((c) => c.priority === 'Critical' && c.status !== 'Resolved').length;
    const overdue = allComplaints.filter((c) => c.isOverdue && c.status !== 'Resolved').length;

    const resolvedDocs = allComplaints.filter((c) => c.status === 'Resolved' && c.resolvedDate);
    const avgResolutionHours = calculateAverageResolutionHours(resolvedDocs);
    const resolutionRate = total ? Number(((resolved / total) * 100).toFixed(1)) : 0;

    // Department performance
    const deptStatsMap = new Map();
    for (const dept of departments) {
      deptStatsMap.set(String(dept._id), {
        departmentId: dept._id,
        name: dept.name,
        code: dept.code,
        total: 0,
        resolved: 0,
        inProgress: 0,
        overdue: 0,
        resolutionHours: [],
      });
    }
    for (const c of allComplaints) {
      if (!c.assignedDepartment) continue;
      const key = String(c.assignedDepartment._id || c.assignedDepartment);
      const bucket = deptStatsMap.get(key);
      if (!bucket) continue;
      bucket.total += 1;
      if (c.status === 'Resolved') {
        bucket.resolved += 1;
        if (c.resolvedDate) {
          bucket.resolutionHours.push(
            Math.max(0, (new Date(c.resolvedDate) - new Date(c.createdAt)) / (1000 * 60 * 60))
          );
        }
      }
      if (c.status === 'In Progress') bucket.inProgress += 1;
      if (c.isOverdue && c.status !== 'Resolved') bucket.overdue += 1;
    }

    const departmentPerformance = Array.from(deptStatsMap.values()).map((d) => ({
      departmentId: d.departmentId,
      name: d.name,
      code: d.code,
      total: d.total,
      resolved: d.resolved,
      inProgress: d.inProgress,
      overdue: d.overdue,
      resolutionRate: d.total ? Number(((d.resolved / d.total) * 100).toFixed(1)) : 0,
      avgHours: d.resolutionHours.length
        ? Number((d.resolutionHours.reduce((a, b) => a + b, 0) / d.resolutionHours.length).toFixed(1))
        : 0,
    }));

    // Category distribution
    const categoryCounts = {};
    for (const c of allComplaints) {
      categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
    }
    const categoryDistribution = Object.entries(categoryCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    // Status breakdown
    const statusCounts = {};
    for (const c of allComplaints) {
      statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
    }
    const statusDistribution = Object.entries(statusCounts).map(([name, count]) => ({ name, count }));

    // Monthly trends (last 6 months + current)
    const monthlyMap = {};
    for (const c of allComplaints) {
      const dt = new Date(c.createdAt);
      const label = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyMap[label]) {
        monthlyMap[label] = { month: label, submitted: 0, resolved: 0 };
      }
      monthlyMap[label].submitted += 1;
      if (c.status === 'Resolved') monthlyMap[label].resolved += 1;
    }
    const monthlyTrends = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month));

    const avgRating = feedbacks.length
      ? Number((feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1))
      : 0;

    res.json({
      success: true,
      summary: {
        total,
        pending,
        inProgress,
        resolved,
        reopened,
        critical,
        overdue,
        avgResolutionHours,
        resolutionRate,
        avgRating,
        feedbackCount: feedbacks.length,
      },
      departmentPerformance,
      categoryDistribution,
      statusDistribution,
      monthlyTrends,
    });
  } catch (err) {
    next(err);
  }
};
