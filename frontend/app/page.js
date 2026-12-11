'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { UserPlus, CheckCircle2, ArrowRight } from 'lucide-react';
import {
  fetchLeads,
  fetchStats,
  createLead,
  updateLead,
  updateLeadStatus,
  deleteLead,
} from '@/lib/api';
import { exportLeadsToCsv, formatLeadId, formatRelativeTime } from '@/lib/constants';
import Sidebar from '@/components/Sidebar';
import TopNav from '@/components/TopNav';
import StatsCards from '@/components/StatsCards';
import PipelineOverview from '@/components/PipelineOverview';
import LeadsTable from '@/components/LeadsTable';
import LeadForm from '@/components/LeadForm';
import LeadFormModal from '@/components/LeadFormModal';
import LeadDetailsModal from '@/components/LeadDetailsModal';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import SettingsView from '@/components/SettingsView';
import ToastContainer from '@/components/ToastContainer';
import { StatusBadge } from '@/components/StatusBadge';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Data state
  const [leads, setLeads] = useState([]);
  const [recentLeads, setRecentLeads] = useState([]);
  const [availableServices, setAvailableServices] = useState([]);
  const [stats, setStats] = useState(null);
  const [apiConnected, setApiConnected] = useState(true);

  // Query & Pagination state
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Settings preferences
  const [defaultLeadStatus, setDefaultLeadStatus] = useState('New');

  // Loading & Error states
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [leadsError, setLeadsError] = useState(null);

  // Modals & Action states
  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    mode: 'create',
    lead: null,
  });
  const [submittingLead, setSubmittingLead] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingLead, setDeletingLead] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  // Toast notifications
  const [toasts, setToasts] = useState([]);
  const toastTimerRefs = useRef({});

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    toastTimerRefs.current[id] = setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
      delete toastTimerRefs.current[id];
    }, 4000);
  }, []);

  const dismissToast = useCallback((id) => {
    if (toastTimerRefs.current[id]) {
      clearTimeout(toastTimerRefs.current[id]);
      delete toastTimerRefs.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load saved UI preferences once on mount
  useEffect(() => {
    try {
      const savedStatus = localStorage.getItem('leadflow_default_status');
      const savedPageSize = localStorage.getItem('leadflow_page_size');
      if (savedStatus) setDefaultLeadStatus(savedStatus);
      if (savedPageSize && [6, 8, 10, 20].includes(Number(savedPageSize))) {
        setPageSize(Number(savedPageSize));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadStatsAndRecent = useCallback(async () => {
    setLoadingStats(true);
    try {
      const [statsData, recentRes] = await Promise.all([
        fetchStats(),
        fetchLeads({ sort: 'newest', page: 1, limit: 5 }),
      ]);
      setStats(statsData);
      setRecentLeads(recentRes.data || []);
      setApiConnected(true);
    } catch (err) {
      setApiConnected(false);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const loadLeads = useCallback(async () => {
    setLoadingLeads(true);
    setLeadsError(null);
    try {
      const res = await fetchLeads({
        search: debouncedSearch,
        status: statusFilter,
        service: serviceFilter,
        sort: sortBy,
        page,
        limit: pageSize,
      });
      setLeads(res.data || []);
      setTotalPages(res.meta?.totalPages || 1);
      setTotalCount(res.meta?.total || 0);
      setAvailableServices(res.meta?.services || []);
      setApiConnected(true);
    } catch (err) {
      setLeadsError(err.message || 'Failed to fetch client inquiries.');
      setApiConnected(false);
    } finally {
      setLoadingLeads(false);
    }
  }, [debouncedSearch, statusFilter, serviceFilter, sortBy, page, pageSize]);

  useEffect(() => {
    loadStatsAndRecent();
  }, [loadStatsAndRecent]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  const refreshAll = useCallback(async () => {
    await Promise.all([loadLeads(), loadStatsAndRecent()]);
  }, [loadLeads, loadStatsAndRecent]);

  function handleSearchChange(value) {
    setSearchInput(value);
  }

  function handleStatusFilterChange(value) {
    setStatusFilter(value);
    setPage(1);
  }

  function handleServiceFilterChange(value) {
    setServiceFilter(value);
    setPage(1);
  }

  function handleSortChange(value) {
    setSortBy(value);
    setPage(1);
  }

  function handlePageSizeChange(nextSize) {
    setPageSize(nextSize);
    setPage(1);
  }

  function handleClearFilters() {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('All');
    setServiceFilter('All');
    setSortBy('newest');
    setPage(1);
  }

  async function handleSaveLead(payload) {
    setSubmittingLead(true);
    try {
      if (formModalState.mode === 'edit' && formModalState.lead) {
        const res = await updateLead(formModalState.lead.id, payload);
        addToast(
          `Updated inquiry for ${res.data.full_name} (${formatLeadId(res.data.id)}).`,
          'success'
        );
        if (selectedLead?.id === res.data.id) {
          setSelectedLead(res.data);
        }
      } else {
        const res = await createLead(payload);
        addToast(
          `Added new lead ${res.data.full_name} (${formatLeadId(res.data.id)}).`,
          'success'
        );
      }

      setFormModalState({ isOpen: false, mode: 'create', lead: null });
      await refreshAll();
    } finally {
      setSubmittingLead(false);
    }
  }

  async function handleDedicatedNewLeadSubmit(payload) {
    setSubmittingLead(true);
    try {
      const res = await createLead(payload);
      addToast(
        `Lead ${res.data.full_name} (${formatLeadId(res.data.id)}) saved to database.`,
        'success'
      );
      await refreshAll();
    } finally {
      setSubmittingLead(false);
    }
  }

  async function handleStatusChange(leadId, newStatus) {
    setUpdatingStatusId(leadId);
    try {
      const res = await updateLeadStatus(leadId, newStatus);
      setLeads((prev) =>
        prev.map((item) => (item.id === leadId ? res.data : item))
      );
      setRecentLeads((prev) =>
        prev.map((item) => (item.id === leadId ? res.data : item))
      );
      if (selectedLead?.id === leadId) {
        setSelectedLead(res.data);
      }
      addToast(
        `Status updated to "${newStatus}" for ${res.data.full_name}.`,
        'success'
      );
      await Promise.all([loadStatsAndRecent(), loadLeads()]);
    } catch (err) {
      addToast(err.message || 'Failed to update lead status.', 'error');
    } finally {
      setUpdatingStatusId(null);
    }
  }

  async function handleConfirmDelete(leadId) {
    setDeletingLead(true);
    try {
      const targetName = deleteTarget?.full_name || 'Lead';
      await deleteLead(leadId);
      setDeleteTarget(null);
      if (selectedLead?.id === leadId) {
        setSelectedLead(null);
      }
      addToast(`Deleted ${targetName} from inquiries.`, 'success');

      // Adjust page if deleting the last item on a later page
      if (leads.length === 1 && page > 1) {
        setPage((prev) => Math.max(1, prev - 1));
      }
      await refreshAll();
    } catch (err) {
      addToast(err.message || 'Failed to delete lead.', 'error');
    } finally {
      setDeletingLead(false);
    }
  }

  async function handleExportFilteredCsv() {
    try {
      const res = await fetchLeads({
        search: debouncedSearch,
        status: statusFilter,
        service: serviceFilter,
        sort: sortBy,
      });
      const exportRows = res.data || [];
      if (exportRows.length === 0) {
        addToast('No inquiries available to export.', 'info');
        return;
      }
      exportLeadsToCsv(exportRows);
      addToast(`Exported ${exportRows.length} inquiries to CSV.`, 'success');
    } catch (err) {
      addToast(err.message || 'Failed to export CSV.', 'error');
    }
  }

  async function handleExportAllCsv() {
    try {
      const res = await fetchLeads({ sort: 'newest' });
      const exportRows = res.data || [];
      if (exportRows.length === 0) {
        addToast('No inquiries found in database.', 'info');
        return;
      }
      exportLeadsToCsv(exportRows);
      addToast(`Downloaded backup CSV (${exportRows.length} leads).`, 'success');
    } catch (err) {
      addToast(err.message || 'Failed to export CSV.', 'error');
    }
  }

  function handleChangeDefaultStatus(status) {
    setDefaultLeadStatus(status);
    try {
      localStorage.setItem('leadflow_default_status', status);
    } catch {
      // Ignore storage error
    }
  }

  function handleChangeDefaultPageSize(size) {
    setPageSize(size);
    setPage(1);
    try {
      localStorage.setItem('leadflow_page_size', String(size));
    } catch {
      // Ignore storage error
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        newLeadsCount={stats?.newLeads ?? 0}
        totalLeadsCount={stats?.totalLeads ?? 0}
        apiConnected={apiConnected}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav
          activeTab={activeTab}
          searchQuery={searchInput}
          onSearchChange={(val) => {
            handleSearchChange(val);
            if (activeTab === 'new-lead' || activeTab === 'settings') {
              setActiveTab('inquiries');
            }
          }}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenAddModal={() =>
            setFormModalState({ isOpen: true, mode: 'create', lead: null })
          }
          recentLeads={recentLeads}
          newLeadsCount={stats?.newLeads ?? 0}
          onSelectLead={(lead) => setSelectedLead(lead)}
          onNavigate={setActiveTab}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1440px] space-y-6">
            {activeTab === 'dashboard' && (
              <>
                <StatsCards
                  stats={stats}
                  loading={loadingStats}
                  activeStatusFilter={statusFilter}
                  onQuickFilterStatus={handleStatusFilterChange}
                />

                <PipelineOverview
                  stats={stats}
                  activeStatus={statusFilter}
                  onSelectStatus={handleStatusFilterChange}
                />

                <LeadsTable
                  leads={leads}
                  loading={loadingLeads}
                  error={leadsError}
                  onRetry={refreshAll}
                  searchQuery={searchInput}
                  onSearchChange={handleSearchChange}
                  statusFilter={statusFilter}
                  onStatusFilterChange={handleStatusFilterChange}
                  serviceFilter={serviceFilter}
                  onServiceFilterChange={handleServiceFilterChange}
                  availableServices={availableServices}
                  sortBy={sortBy}
                  onSortChange={handleSortChange}
                  page={page}
                  totalPages={totalPages}
                  totalCount={totalCount}
                  pageSize={pageSize}
                  onPageChange={setPage}
                  onPageSizeChange={handlePageSizeChange}
                  onClearFilters={handleClearFilters}
                  onViewLead={(lead) => setSelectedLead(lead)}
                  onEditLead={(lead) =>
                    setFormModalState({ isOpen: true, mode: 'edit', lead })
                  }
                  onDeleteLead={(lead) => setDeleteTarget(lead)}
                  onStatusChange={handleStatusChange}
                  updatingStatusId={updatingStatusId}
                  onExportCsv={handleExportFilteredCsv}
                  onAddNewLead={() =>
                    setFormModalState({ isOpen: true, mode: 'create', lead: null })
                  }
                />
              </>
            )}

            {activeTab === 'inquiries' && (
              <LeadsTable
                leads={leads}
                loading={loadingLeads}
                error={leadsError}
                onRetry={refreshAll}
                searchQuery={searchInput}
                onSearchChange={handleSearchChange}
                statusFilter={statusFilter}
                onStatusFilterChange={handleStatusFilterChange}
                serviceFilter={serviceFilter}
                onServiceFilterChange={handleServiceFilterChange}
                availableServices={availableServices}
                sortBy={sortBy}
                onSortChange={handleSortChange}
                page={page}
                totalPages={totalPages}
                totalCount={totalCount}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={handlePageSizeChange}
                onClearFilters={handleClearFilters}
                onViewLead={(lead) => setSelectedLead(lead)}
                onEditLead={(lead) =>
                  setFormModalState({ isOpen: true, mode: 'edit', lead })
                }
                onDeleteLead={(lead) => setDeleteTarget(lead)}
                onStatusChange={handleStatusChange}
                updatingStatusId={updatingStatusId}
                onExportCsv={handleExportFilteredCsv}
                onAddNewLead={() =>
                  setFormModalState({ isOpen: true, mode: 'create', lead: null })
                }
              />
            )}

            {activeTab === 'new-lead' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card lg:col-span-8">
                  <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <UserPlus className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        New Client Inquiry Form
                      </h2>
                      <p className="text-xs text-slate-500">
                        Fields marked with * are required. Submissions persist directly to SQLite.
                      </p>
                    </div>
                  </div>

                  <LeadForm
                    defaultStatus={defaultLeadStatus}
                    submitting={submittingLead}
                    submitLabel="Submit Inquiry"
                    resetOnSuccess
                    onSubmit={handleDedicatedNewLeadSubmit}
                  />
                </div>

                <div className="space-y-4 lg:col-span-4">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
                    <h3 className="text-sm font-bold text-slate-900">
                      Recently Captured
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Latest entries in your CRM database
                    </p>

                    <div className="mt-4 divide-y divide-slate-100">
                      {recentLeads.length === 0 ? (
                        <p className="py-4 text-xs text-slate-400">
                          No leads recorded yet.
                        </p>
                      ) : (
                        recentLeads.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedLead(item)}
                            className="flex w-full items-center justify-between gap-2 py-3 text-left transition-colors hover:bg-slate-50 rounded-lg px-1"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-slate-900">
                                {item.full_name}
                              </p>
                              <p className="truncate text-[11px] text-slate-500">
                                {item.company || item.email} ·{' '}
                                {formatRelativeTime(item.created_at)}
                              </p>
                            </div>
                            <StatusBadge status={item.status} />
                          </button>
                        ))
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab('inquiries')}
                      className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      View All Inquiries
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-indigo-900">
                      <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                      Automatic Pipeline Sync
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-indigo-800/80">
                      Every captured lead immediately updates your dashboard KPI
                      counters, stage distribution bar, and notification feed.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <SettingsView
                defaultStatus={defaultLeadStatus}
                onChangeDefaultStatus={handleChangeDefaultStatus}
                defaultPageSize={pageSize}
                onChangeDefaultPageSize={handleChangeDefaultPageSize}
                onExportAllCsv={handleExportAllCsv}
                totalLeadsCount={stats?.totalLeads ?? 0}
                onNotify={addToast}
              />
            )}
          </div>
        </main>
      </div>

      {/* Add / Edit Modal */}
      <LeadFormModal
        isOpen={formModalState.isOpen}
        mode={formModalState.mode}
        lead={formModalState.lead}
        defaultStatus={defaultLeadStatus}
        submitting={submittingLead}
        onClose={() =>
          setFormModalState({ isOpen: false, mode: 'create', lead: null })
        }
        onSubmit={handleSaveLead}
      />

      {/* View Details Modal */}
      <LeadDetailsModal
        lead={selectedLead}
        isOpen={Boolean(selectedLead)}
        onClose={() => setSelectedLead(null)}
        onEdit={(lead) => {
          setSelectedLead(null);
          setFormModalState({ isOpen: true, mode: 'edit', lead });
        }}
        onDelete={(lead) => {
          setDeleteTarget(lead);
        }}
        onStatusChange={handleStatusChange}
        updatingStatus={updatingStatusId === selectedLead?.id}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        lead={deleteTarget}
        isOpen={Boolean(deleteTarget)}
        deleting={deletingLead}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
