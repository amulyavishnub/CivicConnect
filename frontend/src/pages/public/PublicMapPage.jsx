import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search, Filter } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import IssuesMap from '../../components/map/IssuesMap';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import api from '../../api/axios';

const STATUSES = ['All', 'Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Reopened'];
const PRIORITIES = ['All', 'Low', 'Medium', 'High', 'Critical'];

export default function PublicMapPage() {
  const [complaints, setComplaints] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ status: 'All', category: 'All', priority: 'All', search: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get('/complaints/public', { params: filters })
      .then(({ data }) => setComplaints(data.complaints || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
              <MapPin className="h-4 w-4" /> Public Transparency Portal
            </span>
            <h1 className="mt-1 text-3xl font-bold text-[#0f1f3d]">Public Civic Issues Map</h1>
            <p className="mt-1 text-sm text-slate-600">
              Live neighborhood complaints across municipal wards. Private citizen identities are anonymized.
            </p>
          </div>
          <Link to="/track" className="btn-outline">
            Track by Complaint ID
          </Link>
        </div>

        {/* Filters */}
        <div className="card mt-6 p-4">
          <div className="grid gap-3 md:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search ID, title, or street..."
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
              value={filters.status}
              onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}
              className="input-field"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Statuses' : s}
                </option>
              ))}
            </select>
            <select
              value={filters.priority}
              onChange={(e) => setFilters((p) => ({ ...p, priority: e.target.value }))}
              className="input-field"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p === 'All' ? 'All Priorities' : p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6">
          <IssuesMap complaints={complaints} height="480px" />
        </div>

        {/* Public List */}
        <div className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#0f1f3d]">
              <Filter className="h-4 w-4 text-teal-600" />
              Public Reports ({complaints.length})
            </h2>
          </div>

          {loading ? (
            <div className="card p-8 text-center text-sm text-slate-500">Loading public complaints...</div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {complaints.map((c) => (
                <div key={c._id} className="card flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-teal-700">{c.complaintId}</span>
                      <StatusBadge status={c.status} />
                    </div>
                    <h3 className="mt-2.5 font-bold text-slate-900">{c.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">{c.description}</p>
                    <p className="mt-3 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">Location:</span> {c.location?.address}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">Category:</span> {c.category}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <PriorityBadge priority={c.priority} />
                    <Link
                      to={`/track/${c.complaintId}`}
                      className="text-xs font-semibold text-[#0f1f3d] hover:text-teal-700"
                    >
                      Track Timeline →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
