'use client';

import { LEAD_STATUSES, STATUS_CONFIG } from '@/lib/constants';

export default function PipelineOverview({ stats, activeStatus, onSelectStatus }) {
  const total = stats?.totalLeads || 0;

  const counts = {
    New: stats?.newLeads || 0,
    Contacted: stats?.contactedLeads || 0,
    'In Progress': stats?.inProgressLeads || 0,
    Converted: stats?.convertedLeads || 0,
    Rejected: stats?.rejectedLeads || 0,
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Pipeline Stage Distribution
          </h2>
          <p className="text-xs text-slate-500">
            Click any stage pill below to filter the inquiry table in real time
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500">Win Rate:</span>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700 border border-emerald-200/80 tabular-nums">
            {stats?.conversionRate ?? 0}%
          </span>
        </div>
      </div>

      {/* Segmented progress bar */}
      <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        {total > 0 &&
          LEAD_STATUSES.map((status) => {
            const count = counts[status] || 0;
            if (count === 0) return null;
            const pct = (count / total) * 100;
            return (
              <div
                key={status}
                style={{ width: `${pct}%` }}
                title={`${status}: ${count} (${pct.toFixed(1)}%)`}
                className={`${STATUS_CONFIG[status].bar} transition-all duration-300`}
              />
            );
          })}
      </div>

      {/* Stage breakdown pills */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {LEAD_STATUSES.map((status) => {
          const count = counts[status] || 0;
          const isActive = activeStatus === status;
          const cfg = STATUS_CONFIG[status];

          return (
            <button
              key={status}
              type="button"
              onClick={() => onSelectStatus(isActive ? 'All' : status)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all ${
                isActive
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/15'
                  : 'border-slate-200/80 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
              <span>{status}</span>
              <span className="rounded-md bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-800 shadow-sm tabular-nums">
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
