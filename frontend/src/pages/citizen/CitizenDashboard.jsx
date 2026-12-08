import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, Wrench, CheckCircle2, PlusCircle, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import EmptyState from '../../components/common/EmptyState';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/analytics/dashboard'), api.get('/notifications')])
      .then(([dashRes, notifRes]) => {
        setData(dashRes.data);
        setNotifications((notifRes.data.notifications || []).slice(0, 5));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const summary = data?.summary || { total: 0, pending: 0, inProgress: 0, resolved: 0 };
  const recent = data?.recentComplaints || [];

  return (
    <DashboardLayout
      title={`Welcome, ${user?.fullName?.split(' ')[0] || 'Citizen'}`}
      subtitle="Monitor your submitted civic reports, real-time status timelines, and municipal responses."
      actions={
        <Link to="/citizen/report" className="btn-teal">
          <PlusCircle className="h-4 w-4" />
          Report an Issue
        </Link>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Submitted" value={summary.total} icon={FileText} accent="navy" />
        <StatCard title="Pending Review" value={summary.pending} icon={Clock} accent="indigo" />
        <StatCard title="In Progress" value={summary.inProgress} icon={Wrench} accent="amber" />
        <StatCard title="Resolved Issues" value={summary.resolved} icon={CheckCircle2} accent="emerald" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0f1f3d]">Recent Complaint History</h2>
            <Link to="/citizen/complaints" className="text-xs font-semibold text-teal-700 hover:underline">
              View All →
            </Link>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-slate-500">Loading your complaints...</p>
          ) : recent.length === 0 ? (
            <EmptyState
              title="No complaints submitted yet"
              description="Spotted a pothole, broken streetlight, or water leak? Report it with a map pin and photos."
              action={
                <Link to="/citizen/report" className="btn-primary">
                  Report First Issue
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recent.map((c) => (
                <Link
                  key={c._id}
                  to={`/complaints/${c._id}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 transition hover:bg-slate-50/70"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-teal-700">{c.complaintId}</span>
                      <StatusBadge status={c.status} />
                      <PriorityBadge priority={c.priority} />
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold text-slate-900">{c.title}</p>
                    <p className="text-xs text-slate-500">
                      {c.category} • {c.location?.address}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0f1f3d]">Recent Updates</h2>
            <Link to="/notifications" className="text-xs font-semibold text-teal-700 hover:underline">
              All Alerts
            </Link>
          </div>
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-500">No recent notifications.</p>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div
                  key={n._id}
                  className={`rounded-lg border p-3 text-xs ${
                    n.readStatus ? 'border-slate-200 bg-white' : 'border-teal-200 bg-teal-50/60'
                  }`}
                >
                  <p className="text-slate-700">{n.message}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
