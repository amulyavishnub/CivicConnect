import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Search, AlertTriangle } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import EmptyState from '../../components/common/EmptyState';
import api from '../../api/axios';

export default function MyComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get('/complaints', { params: { status: statusFilter, search } })
      .then(({ data }) => setComplaints(data.complaints || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [statusFilter, search]);

  return (
    <DashboardLayout
      title="My Submitted Complaints"
      subtitle="Track status progress, inspect resolution photos, and manage your civic tickets."
      actions={
        <Link to="/citizen/report" className="btn-teal">
          <PlusCircle className="h-4 w-4" /> Report Issue
        </Link>
      }
    >
      <div className="card mb-6 flex flex-wrap items-center gap-3 p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Complaint ID, title, or address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-full sm:w-52"
        >
          {['All', 'Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Reopened', 'Rejected'].map(
            (s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Statuses' : s}
              </option>
            )
          )}
        </select>
      </div>

      {loading ? (
        <div className="card p-10 text-center text-sm text-slate-500">Loading your complaints...</div>
      ) : complaints.length === 0 ? (
        <EmptyState
          title="No matching complaints"
          description="You haven't reported any complaints matching this filter."
          action={
            <Link to="/citizen/report" className="btn-primary">
              Report an Issue
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {complaints.map((c) => (
            <div key={c._id} className="card flex flex-col justify-between p-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#0f1f3d]">{c.complaintId}</span>
                  <div className="flex items-center gap-2">
                    {c.isOverdue && c.status !== 'Resolved' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                        <AlertTriangle className="h-3 w-3" /> Overdue
                      </span>
                    )}
                    <StatusBadge status={c.status} />
                  </div>
                </div>
                <h3 className="mt-2.5 text-base font-bold text-slate-900">{c.title}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">{c.description}</p>
                <div className="mt-3 space-y-1 text-xs text-slate-500">
                  <p>
                    <strong>Category:</strong> {c.category}
                  </p>
                  <p>
                    <strong>Location:</strong> {c.location?.address}
                  </p>
                  <p>
                    <strong>Department:</strong> {c.assignedDepartment?.name || 'Pending Assignment'}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <PriorityBadge priority={c.priority} />
                <Link to={`/complaints/${c._id}`} className="btn-outline py-1.5 text-xs">
                  Open Details & Timeline
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
