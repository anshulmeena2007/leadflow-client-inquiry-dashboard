'use client';

import { useEffect } from 'react';
import { X, UserPlus, Pencil } from 'lucide-react';
import LeadForm from './LeadForm';

export default function LeadFormModal({
  isOpen,
  mode = 'create',
  lead = null,
  defaultStatus = 'New',
  submitting = false,
  onClose,
  onSubmit,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const isEdit = mode === 'edit' && lead;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-modal-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              {isEdit ? (
                <Pencil className="h-5 w-5" />
              ) : (
                <UserPlus className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2
                id="lead-modal-title"
                className="text-base font-bold text-slate-900"
              >
                {isEdit ? 'Edit Client Inquiry' : 'Add New Lead'}
              </h2>
              <p className="text-xs text-slate-500">
                {isEdit
                  ? `Updating details for ${lead.full_name}`
                  : 'Capture a new client inquiry into your LeadFlow CRM'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6">
          <LeadForm
            initialData={isEdit ? lead : null}
            defaultStatus={defaultStatus}
            submitting={submitting}
            submitLabel={isEdit ? 'Save Changes' : 'Create Lead'}
            onSubmit={onSubmit}
            onCancel={onClose}
          />
        </div>
      </div>
    </div>
  );
}
