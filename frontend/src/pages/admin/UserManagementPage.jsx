import { useState, useEffect, useCallback } from 'react';
import { UserPlus, Search, Trash2, Shield } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../api/axios';

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    role: 'authority',
    department: '',
    designation: '',
  });

  const loadUsers = useCallback(() => {
    api
      .get('/users', { params: { role: roleFilter || undefined, search: search || undefined } })
      .then(({ data }) => setUsers(data.users || []))
      .catch(() => {});
  }, [roleFilter, search]);

  useEffect(() => {
    loadUsers();
    api.get('/departments').then(({ data }) => setDepartments(data.departments || [])).catch(() => {});
  }, [loadUsers]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await api.post('/users', form);
      setForm({ fullName: '', email: '', password: '', phone: '', role: 'authority', department: '', designation: '' });
      setShowForm(false);
      setMessage('User account created successfully.');
      loadUsers();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to create user.');
    }
  };

  const toggleActive = async (u) => {
    await api.put(`/users/${u._id}`, { isActive: !u.isActive });
    loadUsers();
  };

  const handleDelete = async (id) => {
    const { data } = await api.delete(`/users/${id}`);
    setMessage(data.message);
    loadUsers();
  };

  return (
    <DashboardLayout
      title="User Management"
      subtitle="Manage registered citizens, municipal authority officers, and administrators."
      actions={
        <button onClick={() => setShowForm((v) => !v)} className="btn-teal">
          <UserPlus className="h-4 w-4" /> Add Authority / User
        </button>
      }
    >
      {message && (
        <div className="mb-4 rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm text-teal-900">
          {message}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="card mb-6 space-y-4 p-6">
          <h2 className="text-base font-bold text-[#0f1f3d]">Create New Account</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              type="text"
              required
              placeholder="Full Name"
              value={form.fullName}
              onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
              className="input-field"
            />
            <input
              type="email"
              required
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="input-field"
            />
            <input
              type="tel"
              required
              placeholder="Phone Number"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              className="input-field"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Initial Password"
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              className="input-field"
            />
            <select
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              className="input-field"
            >
              <option value="authority">Municipal Authority</option>
              <option value="citizen">Citizen</option>
              <option value="admin">Administrator</option>
            </select>
            {form.role === 'authority' && (
              <select
                value={form.department}
                onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                className="input-field"
              >
                <option value="">Assign Department</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            )}
            <input
              type="text"
              placeholder="Designation (e.g., Executive Engineer)"
              value={form.designation}
              onChange={(e) => setForm((p) => ({ ...p, designation: e.target.value }))}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Create Account
            </button>
          </div>
        </form>
      )}

      <div className="card mb-6 flex flex-wrap gap-3 p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="input-field w-full sm:w-48"
        >
          <option value="">All Roles</option>
          <option value="citizen">Citizens</option>
          <option value="authority">Authorities</option>
          <option value="admin">Administrators</option>
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">User</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Department / Designation</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u._id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-slate-900">{u.fullName}</p>
                  <p className="text-xs text-slate-500">
                    {u.email} • {u.phone}
                  </p>
                </td>
                <td className="px-5 py-3.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
                    <Shield className="h-3 w-3 text-teal-600" /> {u.role}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-600">
                  {u.department?.name || '—'}
                  {u.designation && <p className="text-slate-400">{u.designation}</p>}
                </td>
                <td className="px-5 py-3.5">
                  <button
                    onClick={() => toggleActive(u)}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {u.isActive ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    onClick={() => handleDelete(u._id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete / Deactivate"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
