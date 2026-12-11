'use client';

import { useState, useEffect } from 'react';
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { LEAD_STATUSES, SERVICE_OPTIONS } from '@/lib/constants';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const EMPTY_FORM = {
  full_name: '',
  email: '',
  phone: '',
  company: '',
  service: '',
  subject: '',
  message: '',
  status: 'New',
};

export default function LeadForm({
  initialData = null,
  defaultStatus = 'New',
  onSubmit,
  onCancel,
  submitting = false,
  submitLabel = 'Save Lead',
  resetOnSuccess = false,
}) {
  const [form, setForm] = useState(() =>
    initialData
      ? {
          full_name: initialData.full_name || '',
          email: initialData.email || '',
          phone: initialData.phone || '',
          company: initialData.company || '',
          service: initialData.service || '',
          subject: initialData.subject || '',
          message: initialData.message || '',
          status: initialData.status || defaultStatus,
        }
      : { ...EMPTY_FORM, status: defaultStatus }
  );

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (initialData) {
      setForm({
        full_name: initialData.full_name || '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        company: initialData.company || '',
        service: initialData.service || '',
        subject: initialData.subject || '',
        message: initialData.message || '',
        status: initialData.status || defaultStatus,
      });
      setErrors({});
      setServerError('');
    }
  }, [initialData, defaultStatus]);

  function validate() {
    const nextErrors = {};

    if (!form.full_name.trim()) {
      nextErrors.full_name = 'Full name is required.';
    } else if (form.full_name.trim().length < 2) {
      nextErrors.full_name = 'Full name must be at least 2 characters.';
    }

    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    const phoneDigits = form.phone.replace(/\D/g, '');
    if (!form.phone.trim()) {
      nextErrors.phone = 'Phone number is required.';
    } else if (phoneDigits.length < 7) {
      nextErrors.phone = 'Enter a valid phone number (at least 7 digits).';
    }

    if (!form.message.trim()) {
      nextErrors.message = 'Inquiry message is required.';
    } else if (form.message.trim().length < 5) {
      nextErrors.message = 'Please provide at least 5 characters in the message.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
    if (serverError) setServerError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    try {
      setServerError('');
      await onSubmit({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        company: form.company.trim(),
        service: form.service.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        status: form.status,
      });

      if (resetOnSuccess && !initialData) {
        setForm({ ...EMPTY_FORM, status: defaultStatus });
        setErrors({});
      }
    } catch (err) {
      if (err.details) {
        setErrors((prev) => ({ ...prev, ...err.details }));
      }
      setServerError(err.message || 'Unable to save lead. Please try again.');
    }
  }

  const inputBase =
    'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-2';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Full Name */}
        <div>
          <label
            htmlFor="lead-full-name"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Full Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="lead-full-name"
            type="text"
            value={form.full_name}
            onChange={(e) => handleChange('full_name', e.target.value)}
            placeholder="e.g., Jordan Vance"
            className={`${inputBase} ${
              errors.full_name
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
                : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/15'
            }`}
          />
          {errors.full_name && (
            <p className="mt-1 text-xs text-rose-600">{errors.full_name}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="lead-email"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Email Address <span className="text-rose-500">*</span>
          </label>
          <input
            id="lead-email"
            type="email"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            placeholder="jordan@company.com"
            className={`${inputBase} ${
              errors.email
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
                : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/15'
            }`}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-rose-600">{errors.email}</p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label
            htmlFor="lead-phone"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Phone Number <span className="text-rose-500">*</span>
          </label>
          <input
            id="lead-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            placeholder="+1 (555) 234-5678"
            className={`${inputBase} ${
              errors.phone
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
                : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/15'
            }`}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>
          )}
        </div>

        {/* Company */}
        <div>
          <label
            htmlFor="lead-company"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Company Name
          </label>
          <input
            id="lead-company"
            type="text"
            value={form.company}
            onChange={(e) => handleChange('company', e.target.value)}
            placeholder="e.g., Acme Cloud Corp"
            className={`${inputBase} border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/15`}
          />
        </div>

        {/* Service Interested In */}
        <div>
          <label
            htmlFor="lead-service"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Service Interested In
          </label>
          <select
            id="lead-service"
            value={form.service}
            onChange={(e) => handleChange('service', e.target.value)}
            className={`${inputBase} border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/15`}
          >
            <option value="">Select a service...</option>
            {SERVICE_OPTIONS.map((service) => (
              <option key={service} value={service}>
                {service}
              </option>
            ))}
            {form.service && !SERVICE_OPTIONS.includes(form.service) && (
              <option value={form.service}>{form.service}</option>
            )}
          </select>
        </div>

        {/* Status */}
        <div>
          <label
            htmlFor="lead-status"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Inquiry Status
          </label>
          <select
            id="lead-status"
            value={form.status}
            onChange={(e) => handleChange('status', e.target.value)}
            className={`${inputBase} border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/15`}
          >
            {LEAD_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Inquiry Subject */}
      <div>
        <label
          htmlFor="lead-subject"
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          Inquiry Subject
        </label>
        <input
          id="lead-subject"
          type="text"
          value={form.subject}
          onChange={(e) => handleChange('subject', e.target.value)}
          placeholder="e.g., Custom SaaS Dashboard & API Integration"
          className={`${inputBase} border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/15`}
        />
      </div>

      {/* Inquiry Message */}
      <div>
        <label
          htmlFor="lead-message"
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          Inquiry Message <span className="text-rose-500">*</span>
        </label>
        <textarea
          id="lead-message"
          rows={4}
          value={form.message}
          onChange={(e) => handleChange('message', e.target.value)}
          placeholder="Describe project requirements, timeline, goals, and key deliverables..."
          className={`${inputBase} resize-y ${
            errors.message
              ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
              : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/15'
          }`}
        />
        {errors.message && (
          <p className="mt-1 text-xs text-rose-600">{errors.message}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
