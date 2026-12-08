import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import EmptyState from '../../components/common/EmptyState';
import api from '../../api/axios';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = () => {
    setLoading(true);
    api
      .get('/notifications')
      .then(({ data }) => setNotifications(data.notifications || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, readStatus: true } : n)));
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, readStatus: true })));
  };

  return (
    <DashboardLayout
      title="Notifications"
      subtitle="Stay updated on complaint assignments, progress notes, SLA escalations, and resolutions."
      actions={
        notifications.some((n) => !n.readStatus) && (
          <button onClick={markAllRead} className="btn-outline">
            <CheckCheck className="h-4 w-4 text-teal-600" />
            Mark All Read
          </button>
        )
      }
    >
      {loading ? (
        <div className="card p-10 text-center text-sm text-slate-500">Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <EmptyState
          title="You're all caught up"
          description="Notifications about your complaints and assignments will appear here."
        />
      ) : (
        <div className="card divide-y divide-slate-100">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6 ${
                n.readStatus ? 'bg-white' : 'bg-teal-50/50'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    n.readStatus ? 'bg-slate-100 text-slate-500' : 'bg-teal-600 text-white'
                  }`}
                >
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">{n.message}</p>
                  <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                    <span>{new Date(n.createdAt).toLocaleString()}</span>
                    {n.complaintId && (
                      <Link
                        to={`/complaints/${n.complaintId}`}
                        className="font-semibold text-teal-700 hover:underline"
                      >
                        View {n.complaintCode || 'Complaint'} →
                      </Link>
                    )}
                  </div>
                </div>
              </div>
              {!n.readStatus && (
                <button
                  onClick={() => markRead(n._id)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
