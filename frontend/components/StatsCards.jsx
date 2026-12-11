'use client';

import { Users, Sparkles, Clock, Trophy, ArrowUpRight } from 'lucide-react';

export default function StatsCards({
  stats,
  loading = false,
  activeStatusFilter = 'All',
  onQuickFilterStatus,
}) {
  const totalLeads = stats?.totalLeads ?? 0;
  const newLeads = stats?.newLeads ?? 0;
  const inProgressLeads = stats?.inProgressLeads ?? 0;
  const convertedLeads = stats?.convertedLeads ?? 0;
  const conversionRate = stats?.conversionRate ?? 0;
  const recentLeadsCount = stats?.recentLeadsCount ?? 0;

  const cards = [
    {
      id: 'All',
      title: 'Total Leads',
      value: totalLeads,
      meta: `${recentLeadsCount} added last 7 days`,
      icon: Users,
      iconWrap: 'bg-indigo-50 text-indigo-600 ring-indigo-600/10',
      accent: 'border-indigo-500',
    },
    {
      id: 'New',
      title: 'New Leads',
      value: newLeads,
      meta:
        totalLeads > 0
          ? `${Math.round((newLeads / totalLeads) * 100)}% of total pipeline`
          : 'Awaiting new inquiries',
      icon: Sparkles,
      iconWrap: 'bg-sky-50 text-sky-600 ring-sky-600/10',
      accent: 'border-sky-500',
    },
    {
      id: 'In Progress',
      title: 'In Progress',
      value: inProgressLeads,
      meta: `${stats?.contactedLeads ?? 0} contacted · active deals`,
      icon: Clock,
      iconWrap: 'bg-amber-50 text-amber-600 ring-amber-600/10',
      accent: 'border-amber-500',
    },
    {
      id: 'Converted',
      title: 'Converted Leads',
      value: convertedLeads,
      meta: `${conversionRate}% conversion rate`,
      icon: Trophy,
      iconWrap: 'bg-emerald-50 text-emerald-600 ring-emerald-600/10',
      accent: 'border-emerald-500',
    },
  ];

  return (
    <section
      aria-label="Lead statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = activeStatusFilter === card.id && card.id !== 'All';

        return (
          <button
            key={card.title}
            type="button"
            onClick={() =>
              onQuickFilterStatus?.(
                activeStatusFilter === card.id ? 'All' : card.id
              )
            }
            className={`group relative flex flex-col justify-between rounded-2xl border bg-white p-5 text-left shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover focus:outline-none focus:ring-2 focus:ring-indigo-500/25 ${
              isSelected
                ? 'border-indigo-500 ring-2 ring-indigo-500/15'
                : 'border-slate-200/80'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.title}
                </p>
                {loading ? (
                  <div className="mt-3 h-8 w-16 animate-pulse rounded-lg bg-slate-200" />
                ) : (
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {card.value}
                  </p>
                )}
              </div>

              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform group-hover:scale-105 ${card.iconWrap}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              {loading ? (
                <div className="h-3.5 w-28 animate-pulse rounded bg-slate-100" />
              ) : (
                <span className="text-xs font-medium text-slate-500">
                  {card.meta}
                </span>
              )}
              <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-indigo-600 opacity-0 transition-opacity group-hover:opacity-100">
                Filter
                <ArrowUpRight className="h-3 w-3" />
              </span>
            </div>
          </button>
        );
      })}
    </section>
  );
}
