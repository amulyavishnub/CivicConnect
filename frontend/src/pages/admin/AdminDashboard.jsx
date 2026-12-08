import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  Wrench,
  CheckCircle2,
  RotateCcw,
  AlertOctagon,
  Timer,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import api from '../../api/axios';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [escalationMsg, setEscalationMsg] = useState('');

  const loadDashboard = () => {
    api.get('/analytics/dashboard').then(({ data }) => setAnalytics(data)).catch(() => {});
    api.get('/complaints?limit=8').then(({ data }) => setRecentComplaints(data.complaints || [])).catch(() => {});
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleRunEscalation = async () => {
    const { data } = await api.post('/complaints/escalate');
    setEscalationMsg(data.message);
    loadDashboard();
  };

  const s = analytics?.summary || {
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    reopened: 0,
    critical: 0,
    overdue: 0,
    avgResolutionHours: 0,
    resolutionRate: 0,
  };

  return (
    <DashboardLayout
      title="Administrator Command Center"
      subtitle="City-wide civic complaint oversight, SLA escalations, and departmental KPIs"
      actions={
        <button onClick={handleRunEscalation} className="btn-outline">
          <Zap className="h-4 w-4 text-amber-600" />
          Run SLA Escalation Check
        </button>
      }
    >
      {escalationMsg && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
          {escalationMsg}
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Complaints" value={s.total} icon={FileText} accent="navy" />
        <StatCard title="Pending Triage" value={s.pending} icon={Clock} accent="indigo" />
        <StatCard title="In Progress" value={s.inProgress} icon={Wrench} accent="amber" />
        <StatCard
          title="Resolved"
          value={s.resolved}
          subtitle={`${s.resolutionRate}% overall resolution`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard title="Reopened Cases" value={s.reopened} icon={RotateCcw} accent="indigo" />
        <StatCard title="Critical Active" value={s.critical} icon={AlertOctagon} accent="rose" />
        <StatCard title="Overdue SLA" value={s.overdue} icon={AlertOctagon} accent="rose" />
        <StatCard
          title="Avg Resolution Time"
          value={`${s.avgResolutionHours} hrs`}
          subtitle="From submission to closure"
          icon={Timer}
          accent="teal"
        />
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#0f1f3d]">
            <TrendingUp className="h-4 w-4 text-teal-600" />
            Monthly Complaint Trends
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics?.monthlyTrends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="submitted" stroke="#0f1f3d" strokeWidth={2.5} name="Submitted" />
                <Line type="monotone" dataKey="resolved" stroke="#0d9488" strokeWidth={2.5} name="Resolved" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-base font-bold text-[#0f1f3d]">Department Performance</h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.departmentPerformance || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="code" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" fill="#0f1f3d" name="Total Assigned" radius={[4, 4, 0, 0]} />
                <Bar dataKey="resolved" fill="#0d9488" name="Resolved" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Complaints */}
      <div className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-bold text-[#0f1f3d]">Latest Incoming Complaints</h2>
          <Link to="/admin/complaints" className="text-xs font-semibold text-teal-700 hover:underline">
            Manage All Complaints →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">ID & Title</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Department</th>
                <th className="px-5 py-3">Priority</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentComplaints.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <span className="font-mono text-xs font-bold text-[#0f1f3d]">{c.complaintId}</span>
                    <p className="font-medium text-slate-900">{c.title}</p>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-600">{c.category}</td>
                  <td className="px-5 py-3 text-xs text-slate-600">
                    {c.assignedDepartment?.name || 'Unassigned'}
                  </td>
                  <td className="px-5 py-3">
                    <PriorityBadge priority={c.priority} />
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link to={`/complaints/${c._id}`} className="text-xs font-semibold text-teal-700 hover:underline">
                      Inspect / Assign
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
