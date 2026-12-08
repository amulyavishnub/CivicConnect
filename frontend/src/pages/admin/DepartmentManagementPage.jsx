import { useState, useEffect } from 'react';
import { Building2, Plus, Edit2, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../api/axios';

export default function DepartmentManagementPage() {
  const [departments, setDepartments] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    name: '',
    code: '',
    description: '',
    contactEmail: '',
    contactPhone: '',
    slaHours: 48,
  });

  const loadDepartments = () => {
    api.get('/departments').then(({ data }) => setDepartments(data.departments || [])).catch(() => {});
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const resetForm = () => {
    setForm({ name: '', code: '', description: '', contactEmail: '', contactPhone: '', slaHours: 48 });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      if (editingId) {
        await api.put(`/departments/${editingId}`, form);
        setMessage('Department updated.');
      } else {
        await api.post('/departments', form);
        setMessage('Department created.');
      }
      resetForm();
      loadDepartments();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Operation failed.');
    }
  };

  const startEdit = (dept) => {
    setForm({
      name: dept.name,
      code: dept.code,
      description: dept.description,
      contactEmail: dept.contactEmail || '',
      contactPhone: dept.contactPhone || '',
      slaHours: dept.slaHours || 72,
    });
    setEditingId(dept._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      const { data } = await api.delete(`/departments/${id}`);
      setMessage(data.message);
      loadDepartments();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Cannot delete department.');
    }
  };

  return (
    <DashboardLayout
      title="Department Management"
      subtitle="Configure municipal departments, default SLA hours, and assigned officers."
      actions={
        <button onClick={() => { resetForm(); setShowForm(true); }} className="btn-teal">
          <Plus className="h-4 w-4" /> Add Department
        </button>
      }
    >
      {message && (
        <div className="mb-4 rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm text-teal-900">
          {message}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="card mb-6 space-y-4 p-6">
          <h2 className="text-base font-bold text-[#0f1f3d]">
            {editingId ? 'Edit Municipal Department' : 'New Municipal Department'}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              type="text"
              required
              placeholder="Department Name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="input-field"
            />
            <input
              type="text"
              required
              placeholder="Short Code (e.g. PWRD)"
              value={form.code}
              onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
              className="input-field font-mono uppercase"
            />
            <input
              type="number"
              min={1}
              required
              placeholder="Default SLA Hours"
              value={form.slaHours}
              onChange={(e) => setForm((p) => ({ ...p, slaHours: Number(e.target.value) }))}
              className="input-field"
            />
            <input
              type="email"
              placeholder="Contact Email"
              value={form.contactEmail}
              onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Contact Phone"
              value={form.contactPhone}
              onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))}
              className="input-field"
            />
          </div>
          <textarea
            rows={2}
            required
            placeholder="Department scope and responsibilities..."
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            className="input-field"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetForm} className="btn-outline">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingId ? 'Update Department' : 'Create Department'}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {departments.map((d) => (
          <div key={d._id} className="card p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0f1f3d] text-teal-400">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <span className="font-mono text-xs font-bold text-teal-700">{d.code}</span>
                  <h3 className="text-base font-bold text-slate-900">{d.name}</h3>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => startEdit(d)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                  title="Edit"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(d._id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <p className="mt-3 text-sm text-slate-600">{d.description}</p>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-center text-xs">
              <div>
                <p className="text-slate-400">Assigned</p>
                <p className="font-bold text-slate-900">{d.stats?.total || 0}</p>
              </div>
              <div>
                <p className="text-slate-400">Resolved</p>
                <p className="font-bold text-emerald-700">{d.stats?.resolved || 0}</p>
              </div>
              <div>
                <p className="text-slate-400">SLA Target</p>
                <p className="font-bold text-slate-900">{d.slaHours}h</p>
              </div>
            </div>

            {d.assignedAuthorities?.length > 0 && (
              <div className="mt-3 text-xs text-slate-500">
                <strong>Officers:</strong>{' '}
                {d.assignedAuthorities.map((a) => a.fullName).join(', ')}
              </div>
            )}
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
