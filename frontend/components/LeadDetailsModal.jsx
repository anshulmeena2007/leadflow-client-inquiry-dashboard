'use client';

import { useEffect } from 'react';
import {
  X,
  Mail,
  Phone,
  Building2,
  Briefcase,
  Calendar,
  Clock,
  Pencil,
  Trash2,
  MessageSquareText,
} from 'lucide-react';
import {
  formatLeadId,
  formatDateTime,
  getInitials,
} from '@/lib/constants';
import { StatusSelect } from './StatusBadge';

export default function LeadDetailsModal({
  lead,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
  updatingStatus = false,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !lead) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-details-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-6 py-5">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-sm font-bold text-white shadow-sm">
              {getInitials(lead.full_name)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-700 border border-indigo-200/70">
                  {formatLeadId(lead.id)}
                </span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs font-medium text-slate-500">
                  {lead.company || 'Independent Client'}
                </span>
              </div>
              <h2
                id="lead-details-title"
                className="mt-1 truncate text-lg font-bold text-slate-900"
              >
                {lead.full_name}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-6">
          {/* Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 px-4 py-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Pipeline Status
              </p>
              <p className="text-xs text-slate-500">
                Change stage to update CRM analytics immediately
              </p>
            </div>
            <StatusSelect
              value={lead.status}
              loading={updatingStatus}
              ariaLabel="Change inquiry status"
              onChange={(status) => onStatusChange(lead.id, status)}
            />
          </div>

          {/* Contact & Metadata Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <a
              href={`mailto:${lead.email}`}
              className="flex items-center gap-3 rounded-xl border border-slate-200/80 p-3.5 transition-colors hover:border-indigo-200 hover:bg-indigo-50/30"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Mail className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-400">
                  Email Address
                </p>
                <p className="truncate text-sm font-medium text-slate-900">
                  {lead.email}
                </p>
              </div>
            </a>

            <a
              href={`tel:${lead.phone}`}
              className="flex items-center gap-3 rounded-xl border border-slate-200/80 p-3.5 transition-colors hover:border-indigo-200 hover:bg-indigo-50/30"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Phone className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-400">
                  Phone Number
                </p>
                <p className="truncate text-sm font-medium text-slate-900 tabular-nums">
                  {lead.phone}
                </p>
              </div>
            </a>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Building2 className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-400">Company</p>
                <p className="truncate text-sm font-medium text-slate-900">
                  {lead.company || 'Not specified'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Briefcase className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-400">
                  Service Interested In
                </p>
                <p className="truncate text-sm font-medium text-slate-900">
                  {lead.service || 'General Inquiry'}
                </p>
              </div>
            </div>
          </div>

          {/* Inquiry Subject & Message */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <MessageSquareText className="h-4 w-4 text-indigo-500" />
              Inquiry Details
            </div>
            {lead.subject && (
              <h3 className="mt-2.5 text-sm font-bold text-slate-900">
                {lead.subject}
              </h3>
            )}
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {lead.message}
            </p>
          </div>

          {/* Timestamps */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              Created: {formatDateTime(lead.created_at)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              Updated: {formatDateTime(lead.updated_at)}
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
          <button
            type="button"
            onClick={() => onDelete(lead)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Lead
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onEdit(lead)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Information
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
