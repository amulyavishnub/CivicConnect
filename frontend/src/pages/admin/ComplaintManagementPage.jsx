import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, AlertTriangle, Settings, Tag, ClipboardList, Plus, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import api from '../../api/axios';

export default function ComplaintManagementPage() {
  const [activeTab, setActiveTab] = useState('complaints');
  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState(null);
  const [filters, setFilters] = useState({ status: 'All', priority: 'All', isOverdue: '', search: '' });
  const [message, setMessage] = useState('');

  // Quick Category Creation
  const [newCat, setNewCat] = useState({ name: '', description: '', defaultPriority: 'Medium', slaHours: 48 });

  const loadComplaints = useCallback(() => {
    api
      .get('/complaints', { params: filters })
      .then(({ data }) => setComplaints(data.complaints || []))
      .catch(() => {});
  }, [filters]);

  const loadMeta = () => {
    api.get('/departments').then(({ data }) => setDepartments(data.departments || [])).catch(() => {});
    api.get('/categories').then(({ data }) => setCategories(data.categories || [])).catch(() => {});
    api.get('/settings').then(({ data }) => setSettings(data.settings)).catch(() => {});
  };

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  useEffect(() => {
    loadMeta();
  }, []);

  const handleQuickAssign = async (complaintId, departmentId, priority) => {
    await api.put(`/complaints/${complaintId}/assign`, {
      departmentId: departmentId || undefined,
      priority,
    });
    setMessage('Complaint assignment updated.');
    loadComplaints();
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    await api.post('/categories', newCat);
    setNewCat({ name: '', description: '', defaultPriority: 'Medium', slaHours: 48 });
    setMessage('Category added.');
    loadMeta();
  };

  const handleDeleteCategory = async (id) => {
    await api.delete(`/categories/${id}`);
    setMessage('Category removed.');
    loadMeta();
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await api.put('/settings', settings);
    setMessage('System settings saved.');
  };

  return (
    <DashboardLayout
      title="Complaint & System Management"
      subtitle="Dispatch complaints, monitor overdue tickets, manage categories, and configure SLA rules."
    >
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveTab('complaints')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
            activeTab === 'complaints' ? 'bg-[#0f1f3d] text-white' : 'bg-white text-slate-600 border border-slate-200'
          }`}
        >
          <ClipboardList className="h-4 w-4" /> All Complaints
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
            activeTab === 'categories' ? 'bg-[#0f1f3d] text-white' : 'bg-white text-slate-600 border border-slate-200'
          }`}
        >
          <Tag className="h-4 w-4" /> Categories
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
            activeTab === 'settings' ? 'bg-[#0f1f3d] text-white' : 'bg-white text-slate-600 border border-slate-200'
          }`}
        >
          <Settings className="h-4 w-4" /> System & SLA Settings
        </button>
      </div>

      {message && (
        <div className="mb-4 rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm text-teal-900">
          {message}
        </div>
      )}

      {activeTab === 'complaints' && (
        <>
          <div className="card mb-5 grid gap-3 p-4 md:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search ID, title, address..."
                value={filters.search}
                onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
                className="input-field pl-9"
              />
            </div>
            <select
              value={filters.status}
              onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}
              className="input-field"
            >
              {['All', 'Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Reopened', 'Rejected'].map(
                (s) => (
                  <option key={s} value={s}>
                    {s === 'All' ? 'All Statuses' : s}
                  </option>
                )
              )}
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
              value={filters.isOverdue}
              onChange={(e) => setFilters((p) => ({ ...p, isOverdue: e.target.value }))}
              className="input-field"
            >
              <option value="">All SLA States</option>
              <option value="true">Overdue Only</option>
            </select>
          </div>

          <div className="card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Complaint</th>
                  <th className="px-4 py-3">Citizen</th>
                  <th className="px-4 py-3">Assign Department</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#0f1f3d]">{c.complaintId}</span>
                        {c.isOverdue && c.status !== 'Resolved' && (
                          <span className="inline-flex items-center gap-1 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                            <AlertTriangle className="h-3 w-3" /> OVERDUE
                          </span>
                        )}
                      </div>
                      <p className="font-semibold text-slate-900">{c.title}</p>
                      <p className="text-xs text-slate-500">{c.category}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{c.citizenId?.fullName}</td>
                    <td className="px-4 py-3">
                      <select
                        value={c.assignedDepartment?._id || ''}
                        onChange={(e) => handleQuickAssign(c._id, e.target.value, c.priority)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      >
                        <option value="">Unassigned</option>
                        {departments.map((d) => (
                          <option key={d._id} value={d._id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/complaints/${c._id}`}
                        className="text-xs font-semibold text-teal-700 hover:underline"
                      >
                        Full Control →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'categories' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateCategory} className="card space-y-4 p-6">
            <h3 className="text-base font-bold text-[#0f1f3d]">Add Complaint Category</h3>
            <div className="grid gap-4 sm:grid-cols-4">
              <input
                type="text"
                required
                placeholder="Category Name"
                value={newCat.name}
                onChange={(e) => setNewCat((p) => ({ ...p, name: e.target.value }))}
                className="input-field"
              />
              <select
                value={newCat.defaultPriority}
                onChange={(e) => setNewCat((p) => ({ ...p, defaultPriority: e.target.value }))}
                className="input-field"
              >
                {['Low', 'Medium', 'High', 'Critical'].map((p) => (
                  <option key={p} value={p}>
                    {p} Priority
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                placeholder="SLA Hours"
                value={newCat.slaHours}
                onChange={(e) => setNewCat((p) => ({ ...p, slaHours: Number(e.target.value) }))}
                className="input-field"
              />
              <button type="submit" className="btn-teal">
                <Plus className="h-4 w-4" /> Add Category
              </button>
            </div>
          </form>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <div key={cat._id} className="card flex items-start justify-between p-5">
                <div>
                  <h4 className="font-bold text-slate-900">{cat.name}</h4>
                  <p className="mt-1 text-xs text-slate-500">
                    Default: {cat.defaultPriority} • SLA: {cat.slaHours}h
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteCategory(cat._id)}
                  className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'settings' && settings && (
        <form onSubmit={handleSaveSettings} className="card max-w-2xl space-y-5 p-6">
          <h3 className="text-base font-bold text-[#0f1f3d]">Platform & SLA Configuration</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                Duplicate Detection Radius (meters)
              </label>
              <input
                type="number"
                min={50}
                max={5000}
                value={settings.duplicateRadiusMeters}
                onChange={(e) =>
                  setSettings((p) => ({ ...p, duplicateRadiusMeters: Number(e.target.value) }))
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                Support Email
              </label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => setSettings((p) => ({ ...p, supportEmail: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            {['Critical', 'High', 'Medium', 'Low'].map((prio) => (
              <div key={prio}>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                  {prio} SLA (hrs)
                </label>
                <input
                  type="number"
                  min={1}
                  value={settings.slaHoursByPriority?.[prio] || 24}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      slaHoursByPriority: {
                        ...p.slaHoursByPriority,
                        [prio]: Number(e.target.value),
                      },
                    }))
                  }
                  className="input-field"
                />
              </div>
            ))}
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={settings.autoEscalateEnabled}
              onChange={(e) =>
                setSettings((p) => ({ ...p, autoEscalateEnabled: e.target.checked }))
              }
              className="h-4 w-4 rounded border-slate-300 text-teal-600"
            />
            Enable Automatic SLA Overdue Escalation
          </label>

          <button type="submit" className="btn-primary">
            Save System Settings
          </button>
        </form>
      )}
    </DashboardLayout>
  );
}
