import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Building2,
  UserCheck,
  Clock,
  AlertTriangle,
  Star,
  RotateCcw,
  UploadCloud,
  ArrowLeft,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import ComplaintTimeline from '../../components/common/ComplaintTimeline';
import BeforeAfterGallery from '../../components/common/BeforeAfterGallery';
import IssuesMap from '../../components/map/IssuesMap';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function ComplaintDetailsPage() {
  const { id } = useParams();
  const { user, getDashboardPath } = useAuth();

  const [complaint, setComplaint] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  // Authority / Admin Status Form
  const [nextStatus, setNextStatus] = useState('In Progress');
  const [statusNote, setStatusNote] = useState('');
  const [resolutionSummary, setResolutionSummary] = useState('');
  const [afterFiles, setAfterFiles] = useState([]);

  // Admin Assign Form
  const [assignDept, setAssignDept] = useState('');
  const [assignOfficer, setAssignOfficer] = useState('');
  const [assignPriority, setAssignPriority] = useState('Medium');

  // Citizen Reopen & Feedback
  const [reopenReason, setReopenReason] = useState('');
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/complaints/${id}`);
      setComplaint(data.complaint);
      setFeedback(data.feedback);
      setAssignDept(data.complaint.assignedDepartment?._id || '');
      setAssignOfficer(data.complaint.assignedOfficer?._id || '');
      setAssignPriority(data.complaint.priority || 'Medium');
      setNextStatus(
        data.complaint.status === 'Assigned' || data.complaint.status === 'Reopened'
          ? 'In Progress'
          : 'Resolved'
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load complaint details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
    if (user?.role === 'admin') {
      api.get('/departments').then(({ data }) => setDepartments(data.departments || [])).catch(() => {});
      api.get('/users?role=authority').then(({ data }) => setOfficers(data.users || [])).catch(() => {});
    }
  }, [loadDetails, user?.role]);

  const handleAssign = async (e) => {
    e.preventDefault();
    setActionMsg('');
    try {
      await api.put(`/complaints/${complaint._id}/assign`, {
        departmentId: assignDept || undefined,
        officerId: assignOfficer || undefined,
        priority: assignPriority,
      });
      setActionMsg('Assignment & priority updated successfully.');
      loadDetails();
    } catch (err) {
      setActionMsg(err.response?.data?.message || 'Assignment update failed.');
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setActionMsg('');
    try {
      const formData = new FormData();
      formData.append('status', nextStatus);
      formData.append('note', statusNote);
      if (nextStatus === 'Resolved') {
        formData.append('resolutionSummary', resolutionSummary || statusNote);
      }
      afterFiles.forEach((f) => formData.append('images', f));

      await api.put(`/complaints/${complaint._id}/status`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setStatusNote('');
      setResolutionSummary('');
      setAfterFiles([]);
      setActionMsg(`Complaint marked as ${nextStatus}.`);
      loadDetails();
    } catch (err) {
      setActionMsg(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleReopen = async (e) => {
    e.preventDefault();
    setActionMsg('');
    try {
      await api.post(`/complaints/${complaint._id}/reopen`, { reason: reopenReason });
      setReopenReason('');
      setActionMsg('Complaint reopened and escalated to the assigned team.');
      loadDetails();
    } catch (err) {
      setActionMsg(err.response?.data?.message || 'Unable to reopen complaint.');
    }
  };

  const handleFeedback = async (e) => {
    e.preventDefault();
    setActionMsg('');
    try {
      await api.post('/feedback', {
        complaintId: complaint._id,
        rating,
        comments,
      });
      setActionMsg('Feedback submitted. Thank you!');
      loadDetails();
    } catch (err) {
      setActionMsg(err.response?.data?.message || 'Unable to submit feedback.');
    }
  };

  return (
    <DashboardLayout
      title={complaint ? `Complaint ${complaint.complaintId}` : 'Complaint Details'}
      subtitle={complaint ? complaint.title : 'Inspect full civic workflow, evidence, and actions'}
      actions={
        <Link to={getDashboardPath()} className="btn-outline">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
      }
    >
      {loading ? (
        <div className="card p-10 text-center text-sm text-slate-500">Loading complaint details...</div>
      ) : error ? (
        <div className="card border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">{error}</div>
      ) : (
        complaint && (
          <div className="space-y-6">
            {actionMsg && (
              <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-900">
                {actionMsg}
              </div>
            )}

            {/* Header Info */}
            <div className="card p-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded bg-[#0f1f3d] px-2.5 py-1 font-mono text-xs font-bold text-white">
                  {complaint.complaintId}
                </span>
                <StatusBadge status={complaint.status} />
                <PriorityBadge priority={complaint.priority} />
                {complaint.isOverdue && complaint.status !== 'Resolved' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                    <AlertTriangle className="h-3.5 w-3.5" /> Overdue SLA
                  </span>
                )}
              </div>

              <h2 className="mt-3 text-2xl font-bold text-slate-900">{complaint.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{complaint.description}</p>

              <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 text-teal-600 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">Address</p>
                    <p className="text-slate-800">{complaint.location?.address}</p>
                    {complaint.location?.ward && (
                      <p className="text-xs text-slate-500">{complaint.location.ward}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Building2 className="mt-0.5 h-4 w-4 text-teal-600 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">Department</p>
                    <p className="text-slate-800">
                      {complaint.assignedDepartment?.name || 'Unassigned'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <UserCheck className="mt-0.5 h-4 w-4 text-teal-600 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">Assigned Officer</p>
                    <p className="text-slate-800">
                      {complaint.assignedOfficer?.fullName || 'Pending Officer'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 text-teal-600 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">SLA Deadline</p>
                    <p className="text-slate-800">
                      {complaint.deadlineAt ? new Date(complaint.deadlineAt).toLocaleString() : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Admin Assignment Panel */}
            {user?.role === 'admin' && (
              <form onSubmit={handleAssign} className="card border-indigo-200 bg-indigo-50/30 p-6">
                <h3 className="text-base font-bold text-[#0f1f3d]">Administrator Dispatch & Priority</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-4">
                  <select
                    value={assignDept}
                    onChange={(e) => setAssignDept(e.target.value)}
                    className="input-field"
                  >
                    <option value="">Select Department</option>
                    {departments.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={assignOfficer}
                    onChange={(e) => setAssignOfficer(e.target.value)}
                    className="input-field"
                  >
                    <option value="">Select Officer (Optional)</option>
                    {officers
                      .filter((o) => !assignDept || String(o.department?._id || o.department) === assignDept)
                      .map((o) => (
                        <option key={o._id} value={o._id}>
                          {o.fullName}
                        </option>
                      ))}
                  </select>
                  <select
                    value={assignPriority}
                    onChange={(e) => setAssignPriority(e.target.value)}
                    className="input-field"
                  >
                    {['Low', 'Medium', 'High', 'Critical'].map((p) => (
                      <option key={p} value={p}>
                        {p} Priority
                      </option>
                    ))}
                  </select>
                  <button type="submit" className="btn-primary">
                    Assign & Save
                  </button>
                </div>
              </form>
            )}

            {/* Authority / Admin Progress & Resolution Panel */}
            {(user?.role === 'authority' || user?.role === 'admin') && complaint.status !== 'Resolved' && (
              <form onSubmit={handleStatusUpdate} className="card border-teal-200 bg-teal-50/20 p-6 space-y-4">
                <h3 className="text-base font-bold text-[#0f1f3d]">Process Complaint & Update Status</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                      Next Status
                    </label>
                    <select
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="input-field"
                    >
                      <option value="Under Review">Under Review</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                      Upload After / Progress Photos
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-600 hover:border-teal-500">
                      <UploadCloud className="h-4 w-4 text-teal-600" />
                      <span>{afterFiles.length ? `${afterFiles.length} image(s) selected` : 'Choose photos'}</span>
                      <input
                        type="file"
                        multiple
                        accept=".jpg,.jpeg,.png,.webp"
                        onChange={(e) => setAfterFiles(Array.from(e.target.files || []).slice(0, 5))}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                    Progress Note *
                  </label>
                  <input
                    type="text"
                    required
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Describe field work performed or inspection update..."
                    className="input-field"
                  />
                </div>

                {nextStatus === 'Resolved' && (
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                      Final Resolution Summary
                    </label>
                    <textarea
                      rows={2}
                      value={resolutionSummary}
                      onChange={(e) => setResolutionSummary(e.target.value)}
                      placeholder="Summarize materials used, verification checks, and completion details..."
                      className="input-field"
                    />
                  </div>
                )}

                <button type="submit" className="btn-teal">
                  Update Complaint Status
                </button>
              </form>
            )}

            {/* Before & After Photos */}
            <div className="card p-6">
              <h3 className="mb-4 text-lg font-bold text-[#0f1f3d]">Before & After Photographic Evidence</h3>
              {complaint.resolutionDetails?.summary && (
                <p className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
                  <strong>Resolution Summary:</strong> {complaint.resolutionDetails.summary}
                </p>
              )}
              <BeforeAfterGallery
                beforeImages={complaint.images}
                afterImages={complaint.resolutionDetails?.afterImages}
              />
            </div>

            {/* Citizen Feedback & Reopen */}
            {user?.role === 'citizen' && ['Resolved', 'Rejected'].includes(complaint.status) && (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="card p-6">
                  <h3 className="text-base font-bold text-[#0f1f3d]">Rate Resolution Experience</h3>
                  {feedback ? (
                    <div className="mt-3">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-5 w-5 ${
                              i < feedback.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                            }`}
                          />
                        ))}
                        <span className="ml-2 text-sm font-bold">{feedback.rating}/5</span>
                      </div>
                      <p className="mt-2 text-sm text-slate-600">{feedback.comments}</p>
                    </div>
                  ) : complaint.status === 'Resolved' ? (
                    <form onSubmit={handleFeedback} className="mt-3 space-y-3">
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setRating(num)}
                            className="p-1"
                          >
                            <Star
                              className={`h-6 w-6 ${
                                num <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        placeholder="Share feedback on timeliness and quality of repair..."
                        className="input-field"
                      />
                      <button type="submit" className="btn-teal">
                        Submit Feedback
                      </button>
                    </form>
                  ) : (
                    <p className="mt-2 text-xs text-slate-500">Feedback applies to resolved complaints.</p>
                  )}
                </div>

                <form onSubmit={handleReopen} className="card p-6 space-y-3">
                  <h3 className="flex items-center gap-2 text-base font-bold text-[#0f1f3d]">
                    <RotateCcw className="h-4 w-4 text-purple-600" />
                    Issue Still Unresolved? Reopen Complaint
                  </h3>
                  <textarea
                    rows={2}
                    required
                    minLength={10}
                    value={reopenReason}
                    onChange={(e) => setReopenReason(e.target.value)}
                    placeholder="Explain clearly why the issue requires further action (min 10 chars)..."
                    className="input-field"
                  />
                  <button type="submit" className="btn-outline border-purple-300 text-purple-700 hover:bg-purple-50">
                    Reopen Complaint
                  </button>
                </form>
              </div>
            )}

            {/* Visual Timeline & Map */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="card p-6">
                <h3 className="mb-4 text-lg font-bold text-[#0f1f3d]">Complaint Audit Timeline</h3>
                <ComplaintTimeline updates={complaint.progressUpdates} />
              </div>
              <div className="card p-6">
                <h3 className="mb-4 text-lg font-bold text-[#0f1f3d]">Pinpointed Map Location</h3>
                <IssuesMap complaints={[complaint]} height="340px" zoom={15} detailBasePath="/complaints" />
              </div>
            </div>
          </div>
        )
      )}
    </DashboardLayout>
  );
}
