import { CheckCircle2, Clock, AlertTriangle, RotateCcw, Send, UserCheck, Wrench, XCircle } from 'lucide-react';
import StatusBadge from './StatusBadge';

const ICON_BY_STATUS = {
  Submitted: Send,
  'Under Review': Clock,
  Assigned: UserCheck,
  'In Progress': Wrench,
  Resolved: CheckCircle2,
  Rejected: XCircle,
  Reopened: RotateCcw,
};

export default function ComplaintTimeline({ updates = [] }) {
  if (!updates.length) {
    return <p className="text-sm text-slate-500">No timeline events recorded yet.</p>;
  }

  return (
    <div className="relative space-y-6 before:absolute before:left-4 before:top-2 before:h-[calc(100%-16px)] before:w-0.5 before:bg-slate-200">
      {updates.map((event, index) => {
        const Icon = ICON_BY_STATUS[event.status] || AlertTriangle;
        const isLast = index === updates.length - 1;

        return (
          <div key={event._id || index} className="relative flex gap-4 pl-1">
            <div
              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                isLast
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-300 bg-white text-slate-600'
              }`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge status={event.status} />
                <span className="text-xs text-slate-500">
                  {new Date(event.timestamp).toLocaleString()}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-700">{event.note}</p>
              <p className="mt-1.5 text-xs font-medium text-slate-500">
                Updated by {event.updatedByName || 'System'} ({event.updatedByRole || 'system'})
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
