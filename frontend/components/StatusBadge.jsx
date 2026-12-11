'use client';

import { ChevronDown, Loader2 } from 'lucide-react';
import { LEAD_STATUSES, STATUS_CONFIG } from '@/lib/constants';

export function StatusBadge({ status, size = 'sm' }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.New;
  const padding = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${padding} ${config.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {status}
    </span>
  );
}

export function StatusSelect({
  value,
  onChange,
  disabled = false,
  loading = false,
  ariaLabel = 'Change lead status',
}) {
  const config = STATUS_CONFIG[value] || STATUS_CONFIG.New;

  return (
    <div className="relative inline-flex items-center">
      <span
        className={`pointer-events-none absolute left-2.5 h-1.5 w-1.5 rounded-full ${config.dot}`}
      />
      <select
        aria-label={ariaLabel}
        value={value}
        disabled={disabled || loading}
        onChange={(e) => onChange(e.target.value)}
        className={`appearance-none cursor-pointer rounded-full border pl-5 pr-7 py-1 text-xs font-medium transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-60 ${config.badge}`}
      >
        {LEAD_STATUSES.map((statusOption) => (
          <option
            key={statusOption}
            value={statusOption}
            className="bg-white text-slate-900 font-medium"
          >
            {statusOption}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-2 text-current opacity-70">
        {loading ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <ChevronDown className="h-3 w-3" />
        )}
      </span>
    </div>
  );
}
