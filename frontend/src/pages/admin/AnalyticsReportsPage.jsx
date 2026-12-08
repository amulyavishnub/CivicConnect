import { useState, useEffect } from 'react';
import { Download, BarChart3, Award } from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../api/axios';

const CHART_COLORS = ['#0f1f3d', '#0d9488', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#10b981', '#ec4899', '#64748b'];

export default function AnalyticsReportsPage() {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    api.get('/analytics/dashboard').then(({ data }) => setAnalytics(data)).catch(() => {});
  }, []);

  const handleExportCsv = () => {
    if (!analytics?.departmentPerformance) return;
    const rows = [
      ['Department', 'Code', 'Total', 'Resolved', 'In Progress', 'Overdue', 'Resolution Rate (%)', 'Avg Hours'],
      ...analytics.departmentPerformance.map((d) => [
        `"${d.name}"`,
        d.code,
        d.total,
        d.resolved,
        d.inProgress,
        d.overdue,
        d.resolutionRate,
        d.avgHours,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `civicconnect-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const s = analytics?.summary || {};

  return (
    <DashboardLayout
      title="Analytics & Municipal Reports"
      subtitle="Data-driven insights calculated directly from live MongoDB complaint and feedback records."
      actions={
        <button onClick={handleExportCsv} className="btn-primary">
          <Download className="h-4 w-4" /> Export CSV Report
        </button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">Overall Resolution Rate</p>
          <p className="mt-2 text-3xl font-bold text-teal-700">{s.resolutionRate ?? 0}%</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">Average Resolution Time</p>
          <p className="mt-2 text-3xl font-bold text-[#0f1f3d]">{s.avgResolutionHours ?? 0} hrs</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">Citizen Rating Average</p>
          <p className="mt-2 flex items-center gap-2 text-3xl font-bold text-amber-600">
            <Award className="h-7 w-7" /> {s.avgRating ?? 0} / 5
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#0f1f3d]">
            <BarChart3 className="h-4 w-4 text-teal-600" />
            Category-wise Distribution
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.categoryDistribution || []} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0d9488" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-base font-bold text-[#0f1f3d]">Status Breakdown</h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics?.statusDistribution || []}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label
                >
                  {(analytics?.statusDistribution || []).map((_, index) => (
                    <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card mt-6 overflow-x-auto">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-bold text-[#0f1f3d]">Departmental Authority Performance Scorecard</h2>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Department</th>
              <th className="px-5 py-3">Total Assigned</th>
              <th className="px-5 py-3">Resolved</th>
              <th className="px-5 py-3">In Progress</th>
              <th className="px-5 py-3">Overdue</th>
              <th className="px-5 py-3">Resolution Rate</th>
              <th className="px-5 py-3">Avg Turnaround</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(analytics?.departmentPerformance || []).map((d) => (
              <tr key={d.departmentId}>
                <td className="px-5 py-3.5 font-semibold text-slate-900">
                  {d.name} <span className="ml-1 font-mono text-xs text-slate-400">({d.code})</span>
                </td>
                <td className="px-5 py-3.5">{d.total}</td>
                <td className="px-5 py-3.5 font-semibold text-emerald-700">{d.resolved}</td>
                <td className="px-5 py-3.5 text-amber-700">{d.inProgress}</td>
                <td className="px-5 py-3.5 text-rose-600">{d.overdue}</td>
                <td className="px-5 py-3.5 font-bold text-[#0f1f3d]">{d.resolutionRate}%</td>
                <td className="px-5 py-3.5 text-slate-600">{d.avgHours} hrs</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
