import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardCheck,
  Inbox,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Search,
  ArrowRight,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import EmptyState from '../../components/common/EmptyState';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function AuthorityDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ status: 'All', category: 'All', priority: 'All', search: '' });
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [analyticsRes, complaintsRes] = await Promise.all([
        api.get('/analytics/dashboard'),
        api.get('/complaints', { params: filters }),
      ]);
      setAnalytics(analyticsRes.data);
      setComplaints(complaintsRes.data.complaints || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleQuickAccept = async (id) => {
    await api.put(`/complaints/${id}/status`, {
      status: 'In Progress',
      note: 'Complaint accepted by municipal officer; field inspection started.',
    });
    loadData();
  };

  const summary = analytics?.summary || {
    assigned: 0,
    newComplaints: 0,
    pending: 0,
    resolved: 0,
    overdue: 0,
    resolutionRate: 0,
    avgResolutionHours: 0,
  };

  return (
    <DashboardLayout
      title="Municipal Authority Workspace"
      subtitle={`${user?.department?.name || 'Departmental'} Queue — Accept, process, and resolve assigned civic issues`}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Assigned Total" value={summary.assigned} icon={ClipboardCheck} accent="navy" />
        <StatCard title="New / Unstarted" value={summary.newComplaints} icon={Inbox} accent="indigo" />
        <StatCard title="Active Pending" value={summary.pending} icon={Clock} accent="amber" />
        <StatCard title="Resolved" value={summary.resolved} subtitle={`${summary.resolutionRate}% rate`} icon={CheckCircle2} accent="emerald" />
        <StatCard title="Overdue SLA" value={summary.overdue} icon={AlertTriangle} accent="rose" />
      </div>

      {/* Department Performance Chart */}
      {analytics?.categoryBreakdown?.length > 0 && (
        <div className="card mt-6 p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0f1f3d]">Department Workload by Category</h2>
              <p className="text-xs text-slate-500">
                Average Resolution Time: <strong>{summary.avgResolutionHours} hrs</strong>
              </p>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.categoryBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0d9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card mt-6 p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search ID, location, title..."
              value={filters.search}
              onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
              className="input-field pl-9"
            />
          </div>
          <select
            value={filters.category}
            onChange={(e) => setFilters((p) => ({ ...p, category: e.target.value }))}
            className="input-field"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
          <select
            value={filters.priority}
            onChange={(e) => setFilters((p) => ({ ...p, priority: e.target.value }))}
            className="input-field"
          >
            {['All', 'Low', 'Medium', 'High', 'Critical'].map((p) => (
              <option key={p} value={p}>
                {p === 'All' ? 'All Priorities' : p}
              </option>
            ))}
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}
            className="input-field"
          >
            {['All', 'Assigned', 'In Progress', 'Reopened', 'Resolved', 'Rejected'].map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Statuses' : s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Assigned Complaints Table */}
      <div className="mt-6">
        {loading ? (
          <div className="card p-10 text-center text-sm text-slate-500">Loading assigned complaints...</div>
        ) : complaints.length === 0 ? (
          <EmptyState
            title="No assigned complaints found"
            description="Adjust your filters or check back when administrators route new complaints to your department."
          />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Complaint</th>
                  <th className="px-4 py-3.5">Location</th>
                  <th className="px-4 py-3.5">Priority</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Deadline</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <span className="font-mono text-xs font-bold text-[#0f1f3d]">{c.complaintId}</span>
                      <p className="font-semibold text-slate-900">{c.title}</p>
                      <p className="text-xs text-slate-500">{c.category}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">{c.location?.address}</td>
                    <td className="px-4 py-3.5">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-1">
                        <StatusBadge status={c.status} />
                        {c.isOverdue && c.status !== 'Resolved' && (
                          <span className="text-[11px] font-semibold text-rose-600">Overdue SLA</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {c.deadlineAt ? new Date(c.deadlineAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {['Assigned', 'Reopened'].includes(c.status) && (
                          <button
                            onClick={() => handleQuickAccept(c._id)}
                            className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                          >
                            Accept & Start
                          </button>
                        )}
                        <Link
                          to={`/complaints/${c._id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Process <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
