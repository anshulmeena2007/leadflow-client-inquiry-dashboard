'use client';

import {
  Search,
  Filter,
  ArrowUpDown,
  Download,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Inbox,
  X,
  Plus,
  Building2,
  Mail,
  Phone,
  RefreshCw,
} from 'lucide-react';
import {
  LEAD_STATUSES,
  SERVICE_OPTIONS,
  formatLeadId,
  formatDate,
  formatRelativeTime,
  getInitials,
} from '@/lib/constants';
import { StatusSelect } from './StatusBadge';

export default function LeadsTable({
  leads = [],
  loading = false,
  error = null,
  onRetry,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  serviceFilter,
  onServiceFilterChange,
  availableServices = [],
  sortBy,
  onSortChange,
  page,
  totalPages,
  totalCount,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onClearFilters,
  onViewLead,
  onEditLead,
  onDeleteLead,
  onStatusChange,
  updatingStatusId,
  onExportCsv,
  onAddNewLead,
}) {
  const mergedServices = Array.from(
    new Set([...SERVICE_OPTIONS, ...availableServices])
  ).sort((a, b) => a.localeCompare(b));

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'All' ||
    serviceFilter !== 'All';

  const startItem = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalCount);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-card overflow-hidden">
      {/* Header & Controls */}
      <div className="border-b border-slate-200/80 p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-bold tracking-tight text-slate-900">
              Client Inquiries
            </h2>
            <p className="text-xs text-slate-500">
              Manage inbound leads, update pipeline stages, and review inquiry messages
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportCsv}
              disabled={leads.length === 0 || loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={onAddNewLead}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
            >
              <Plus className="h-3.5 w-3.5" />
              New Inquiry
            </button>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
          {/* Search Input */}
          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search name, email, phone, company, or ID..."
              aria-label="Filter leads by keyword"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-8 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div className="relative lg:col-span-3">
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-8 text-xs sm:text-sm font-medium text-slate-700 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            >
              <option value="All">All Statuses</option>
              {LEAD_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {/* Service Filter */}
          <div className="relative lg:col-span-3">
            <select
              aria-label="Filter by service"
              value={serviceFilter}
              onChange={(e) => onServiceFilterChange(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            >
              <option value="All">All Services</option>
              {mergedServices.map((service) => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Dropdown */}
          <div className="relative lg:col-span-2">
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <select
              aria-label="Sort leads"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-6 text-xs sm:text-sm font-medium text-slate-700 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name_asc">Name (A–Z)</option>
              <option value="name_desc">Name (Z–A)</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-3 flex items-center justify-between rounded-xl bg-indigo-50/70 px-3 py-2 text-xs">
            <span className="font-medium text-indigo-800">
              Showing {totalCount} matching {totalCount === 1 ? 'inquiry' : 'inquiries'}
            </span>
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Error State */}
      {error && (
        <div className="m-4 flex flex-col items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-rose-800">
              Could not load client inquiries
            </p>
            <p className="mt-0.5 text-xs text-rose-700">{error}</p>
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          )}
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="divide-y divide-slate-100 p-4">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4 py-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 animate-pulse rounded-full bg-slate-200" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-32 animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-44 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
              <div className="hidden h-3.5 w-28 animate-pulse rounded bg-slate-100 md:block" />
              <div className="hidden h-3.5 w-24 animate-pulse rounded bg-slate-100 lg:block" />
              <div className="h-6 w-24 animate-pulse rounded-full bg-slate-200" />
            </div>
          ))}
        </div>
      ) : leads.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Inbox className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-slate-900">
            {hasActiveFilters
              ? 'No inquiries match your current filters'
              : 'No client inquiries yet'}
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            {hasActiveFilters
              ? 'Try adjusting your search keywords, status filter, or selected service category.'
              : 'Capture your first inbound lead to start tracking conversations and conversions.'}
          </p>
          <div className="mt-5 flex items-center gap-2.5">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={onClearFilters}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Reset Filters
              </button>
            ) : null}
            <button
              type="button"
              onClick={onAddNewLead}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add New Lead
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop & Tablet Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="whitespace-nowrap px-4 py-3.5">Lead ID</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Client Name</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Email</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Phone</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Company</th>
                  <th className="whitespace-nowrap px-4 py-3.5">
                    Service Interested In
                  </th>
                  <th className="whitespace-nowrap px-4 py-3.5">Inquiry Date</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Status</th>
                  <th className="whitespace-nowrap px-4 py-3.5 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {leads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="group transition-colors hover:bg-slate-50/90"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => onViewLead(lead)}
                        className="font-mono text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline tabular-nums"
                      >
                        {formatLeadId(lead.id)}
                      </button>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => onViewLead(lead)}
                        className="flex items-center gap-2.5 text-left focus:outline-none"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700 ring-1 ring-indigo-600/10">
                          {getInitials(lead.full_name)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                            {lead.full_name}
                          </p>
                          {lead.subject && (
                            <p className="max-w-[180px] truncate text-[11px] text-slate-500">
                              {lead.subject}
                            </p>
                          )}
                        </div>
                      </button>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                      <a
                        href={`mailto:${lead.email}`}
                        className="hover:text-indigo-600 hover:underline"
                      >
                        {lead.email}
                      </a>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600 tabular-nums">
                      {lead.phone}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-slate-700">
                      {lead.company || (
                        <span className="text-slate-400 italic">Individual</span>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      {lead.service ? (
                        <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {lead.service}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">General</span>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <div className="text-xs font-medium text-slate-700 tabular-nums">
                        {formatDate(lead.created_at)}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {formatRelativeTime(lead.created_at)}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <StatusSelect
                        value={lead.status}
                        loading={updatingStatusId === lead.id}
                        ariaLabel={`Update status for ${lead.full_name}`}
                        onChange={(newStatus) => onStatusChange(lead.id, newStatus)}
                      />
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onViewLead(lead)}
                          title="View Details"
                          aria-label={`View details for ${lead.full_name}`}
                          className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditLead(lead)}
                          title="Edit Lead"
                          aria-label={`Edit ${lead.full_name}`}
                          className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-amber-50 hover:text-amber-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteLead(lead)}
                          title="Delete Lead"
                          aria-label={`Delete ${lead.full_name}`}
                          className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View */}
          <div className="divide-y divide-slate-100 md:hidden">
            {leads.map((lead) => (
              <div key={lead.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                      {getInitials(lead.full_name)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-indigo-600">
                          {formatLeadId(lead.id)}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {formatDate(lead.created_at)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onViewLead(lead)}
                        className="truncate text-sm font-semibold text-slate-900"
                      >
                        {lead.full_name}
                      </button>
                    </div>
                  </div>

                  <StatusSelect
                    value={lead.status}
                    loading={updatingStatusId === lead.id}
                    ariaLabel={`Update status for ${lead.full_name}`}
                    onChange={(newStatus) => onStatusChange(lead.id, newStatus)}
                  />
                </div>

                <div className="grid grid-cols-1 gap-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2 truncate">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">{lead.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{lead.phone}</span>
                  </div>
                  {lead.company && (
                    <div className="flex items-center gap-2">
                      <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{lead.company}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                    {lead.service || 'General Inquiry'}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onViewLead(lead)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditLead(lead)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteLead(lead)}
                      className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/50 px-4 py-3.5 sm:flex-row sm:px-5">
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="tabular-nums">
                Showing <strong className="text-slate-800">{startItem}</strong>–
                <strong className="text-slate-800">{endItem}</strong> of{' '}
                <strong className="text-slate-800">{totalCount}</strong> inquiries
              </span>

              <select
                aria-label="Rows per page"
                value={pageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
              >
                {[6, 8, 10, 20].map((size) => (
                  <option key={size} value={size}>
                    {size} / page
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                aria-label="Previous page"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(
                  (p) =>
                    p === 1 ||
                    p === totalPages ||
                    Math.abs(p - page) <= 1
                )
                .map((p, idx, arr) => {
                  const showEllipsis = idx > 0 && p - arr[idx - 1] > 1;
                  return (
                    <span key={p} className="inline-flex items-center gap-1">
                      {showEllipsis && (
                        <span className="px-1 text-xs text-slate-400">...</span>
                      )}
                      <button
                        type="button"
                        onClick={() => onPageChange(p)}
                        className={`h-8 min-w-[32px] rounded-lg px-2 text-xs font-semibold tabular-nums transition-colors ${
                          p === page
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {p}
                      </button>
                    </span>
                  );
                })}

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                aria-label="Next page"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
