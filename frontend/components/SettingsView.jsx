'use client';

import { useState } from 'react';
import {
  Database,
  Download,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Sliders,
} from 'lucide-react';
import { LEAD_STATUSES } from '@/lib/constants';
import { fetchHealth } from '@/lib/api';

export default function SettingsView({
  defaultStatus,
  onChangeDefaultStatus,
  defaultPageSize,
  onChangeDefaultPageSize,
  onExportAllCsv,
  totalLeadsCount = 0,
  onNotify,
}) {
  const [checking, setChecking] = useState(false);
  const [healthInfo, setHealthInfo] = useState(null);

  async function handleTestConnection() {
    setChecking(true);
    try {
      const data = await fetchHealth();
      setHealthInfo({ ok: true, ...data });
      onNotify?.('Backend API and SQLite database are healthy.', 'success');
    } catch (err) {
      setHealthInfo({ ok: false, error: err.message });
      onNotify?.(err.message || 'Backend connection failed.', 'error');
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* CRM Defaults */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Sliders className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              CRM Pipeline Preferences
            </h2>
            <p className="text-xs text-slate-500">
              Customize default values for new inquiries and table pagination
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-default-status"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Default Status for New Leads
            </label>
            <select
              id="settings-default-status"
              value={defaultStatus}
              onChange={(e) => {
                onChangeDefaultStatus(e.target.value);
                onNotify?.(
                  `Default status set to "${e.target.value}".`,
                  'success'
                );
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            >
              {LEAD_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-slate-500">
              Pre-selected when opening the Add New Lead form.
            </p>
          </div>

          <div>
            <label
              htmlFor="settings-page-size"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Default Inquiries Per Page
            </label>
            <select
              id="settings-page-size"
              value={defaultPageSize}
              onChange={(e) => {
                const nextSize = Number(e.target.value);
                onChangeDefaultPageSize(nextSize);
                onNotify?.(`Table page size updated to ${nextSize}.`, 'success');
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            >
              {[6, 8, 10, 20].map((size) => (
                <option key={size} value={size}>
                  {size} inquiries per page
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-slate-500">
              Controls how many client rows render per page.
            </p>
          </div>
        </div>
      </div>

      {/* Backend Diagnostics & Data Export */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                API & SQLite Diagnostics
              </h3>
              <p className="text-xs text-slate-500">
                Verify Express REST API connectivity
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Endpoint</span>
              <span className="font-mono font-medium text-slate-800">
                /api/health
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Storage Engine</span>
              <span className="font-medium text-slate-800">SQLite</span>
            </div>
            {healthInfo && (
              <div className="flex items-center justify-between border-t border-slate-200/80 pt-2">
                <span className="text-slate-500">Status</span>
                {healthInfo.ok ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Online ({healthInfo.environment})
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-rose-600">
                    <XCircle className="h-3.5 w-3.5" />
                    Unreachable
                  </span>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleTestConnection}
            disabled={checking}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`}
            />
            {checking ? 'Testing Connection...' : 'Run Health Check'}
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Export CRM Records
              </h3>
              <p className="text-xs text-slate-500">
                Download all client inquiries as CSV
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-600">
            Generate a clean spreadsheet export containing{' '}
            <strong className="text-slate-900">{totalLeadsCount}</strong> total
            client inquiries with contact fields, service category, message body,
            and timestamps.
          </p>

          <button
            type="button"
            onClick={onExportAllCsv}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
          >
            <Download className="h-3.5 w-3.5" />
            Download Full CSV Backup
          </button>
        </div>
      </div>
    </div>
  );
}
