import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Search, MapPin, Building2, Calendar, AlertTriangle, Star } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import ComplaintTimeline from '../../components/common/ComplaintTimeline';
import BeforeAfterGallery from '../../components/common/BeforeAfterGallery';
import api from '../../api/axios';

export default function TrackComplaintPage() {
  const { complaintId: paramId } = useParams();
  const navigate = useNavigate();

  const [queryId, setQueryId] = useState(paramId || '');
  const [complaint, setComplaint] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchComplaint = async (idToLookup) => {
    if (!idToLookup.trim()) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/complaints/track/${encodeURIComponent(idToLookup.trim())}`);
      setComplaint(data.complaint);
      setFeedback(data.feedback);
    } catch (err) {
      setComplaint(null);
      setFeedback(null);
      setError(err.response?.data?.message || 'Complaint not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (paramId) {
      setQueryId(paramId);
      fetchComplaint(paramId);
    }
  }, [paramId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!queryId.trim()) return;
    navigate(`/track/${encodeURIComponent(queryId.trim().toUpperCase())}`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-[#0f1f3d]">Track Complaint Progress</h1>
          <p className="mt-2 text-sm text-slate-600">
            Enter your unique CivicConnect Complaint ID (e.g. <span className="font-mono font-semibold">CC-2026-1001A1</span>) to view live timeline updates.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mx-auto mt-6 flex max-w-xl gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter Complaint ID (e.g. CC-2026-1001A1)"
              className="input-field pl-10 font-mono uppercase"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary px-6">
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs text-slate-500">
          <span>Try sample IDs:</span>
          {['CC-2026-1001A1', 'CC-2026-1003C3', 'CC-2026-1005E5'].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => navigate(`/track/${sample}`)}
              className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-teal-700 hover:border-teal-400"
            >
              {sample}
            </button>
          ))}
        </div>

        {error && (
          <div className="card mt-8 border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
            {error}
          </div>
        )}

        {complaint && (
          <div className="mt-8 space-y-6">
            <div className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded bg-[#0f1f3d] px-2.5 py-1 font-mono text-xs font-bold text-white">
                      {complaint.complaintId}
                    </span>
                    <StatusBadge status={complaint.status} />
                    <PriorityBadge priority={complaint.priority} />
                    {complaint.isOverdue && complaint.status !== 'Resolved' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                        <AlertTriangle className="h-3.5 w-3.5" /> Overdue / Escalated
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 text-xl font-bold text-slate-900">{complaint.title}</h2>
                  <p className="mt-1 text-sm text-slate-600">{complaint.description}</p>
                </div>
              </div>

              <div className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 text-teal-600 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">Location</p>
                    <p className="text-slate-700">{complaint.location?.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Building2 className="mt-0.5 h-4 w-4 text-teal-600 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">Assigned Department</p>
                    <p className="text-slate-700">
                      {complaint.assignedDepartment?.name || 'Pending Admin Assignment'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Calendar className="mt-0.5 h-4 w-4 text-teal-600 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">Submitted On</p>
                    <p className="text-slate-700">{new Date(complaint.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="mb-4 text-lg font-bold text-[#0f1f3d]">Resolution Timeline</h3>
              <ComplaintTimeline updates={complaint.progressUpdates} />
            </div>

            <div className="card p-6">
              <h3 className="mb-4 text-lg font-bold text-[#0f1f3d]">Before & After Evidence</h3>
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

            {feedback && (
              <div className="card p-6">
                <h3 className="text-lg font-bold text-[#0f1f3d]">Citizen Feedback</h3>
                <div className="mt-2 flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${i < feedback.rating ? 'fill-amber-400' : 'text-slate-300'}`}
                    />
                  ))}
                  <span className="ml-2 text-sm font-semibold text-slate-700">{feedback.rating}/5</span>
                </div>
                {feedback.comments && <p className="mt-2 text-sm text-slate-600">{feedback.comments}</p>}
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
