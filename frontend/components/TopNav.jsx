'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  Bell,
  Plus,
  X,
  ChevronDown,
  Clock,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import { formatRelativeTime, formatLeadId } from '@/lib/constants';
import { StatusBadge } from './StatusBadge';

const PAGE_TITLES = {
  dashboard: {
    title: 'Lead Dashboard',
    subtitle: 'Monitor inbound client inquiries, pipeline velocity, and conversions',
  },
  inquiries: {
    title: 'All Client Inquiries',
    subtitle: 'Search, filter, update statuses, and export your full inquiry database',
  },
  'new-lead': {
    title: 'Capture New Lead',
    subtitle: 'Record a new client inquiry directly into the CRM pipeline',
  },
  settings: {
    title: 'Workspace Settings',
    subtitle: 'Configure LeadFlow preferences, API diagnostics, and exports',
  },
};

export default function TopNav({
  activeTab,
  searchQuery,
  onSearchChange,
  onOpenSidebar,
  onOpenAddModal,
  recentLeads = [],
  newLeadsCount = 0,
  onSelectLead,
  onNavigate,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const meta = PAGE_TITLES[activeTab] || PAGE_TITLES.dashboard;

  useEffect(() => {
    function handleOutsideClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const topNotifications = recentLeads.slice(0, 5);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile menu + Title */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              {meta.title}
            </h1>
            <p className="hidden truncate text-xs text-slate-500 md:block">
              {meta.subtitle}
            </p>
          </div>
        </div>

        {/* Right: Search, Notifications, Profile, Add Lead */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search Input */}
          <div className="relative hidden md:block w-60 lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search leads, companies, emails..."
              aria-label="Search leads"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              aria-label="Notifications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <Bell className="h-4.5 w-4.5" />
              {newLeadsCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white shadow-sm">
                  {newLeadsCount > 9 ? '9+' : newLeadsCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="fixed left-4 right-4 top-[68px] z-50 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80">
                <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
                  <span className="text-xs font-semibold text-slate-900">
                    Recent Lead Activity
                  </span>
                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                    {newLeadsCount} New
                  </span>
                </div>
                <div className="mt-1 max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {topNotifications.length === 0 ? (
                    <div className="px-3 py-6 text-center text-xs text-slate-500">
                      No recent inquiries yet.
                    </div>
                  ) : (
                    topNotifications.map((lead) => (
                      <button
                        key={lead.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          onSelectLead(lead);
                        }}
                        className="flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-50"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {lead.full_name}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {lead.company || lead.service || lead.email}
                          </p>
                          <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-slate-400">
                            <Clock className="h-3 w-3" />
                            {formatLeadId(lead.id)} · {formatRelativeTime(lead.created_at)}
                          </span>
                        </div>
                        <StatusBadge status={lead.status} />
                      </button>
                    ))
                  )}
                </div>
                <div className="border-t border-slate-100 pt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      onNavigate('inquiries');
                    }}
                    className="w-full rounded-lg py-1.5 text-center text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                  >
                    View all inquiries
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Add New Lead Primary CTA */}
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all hover:bg-indigo-700 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add New Lead</span>
            <span className="sm:hidden">New</span>
          </button>

          {/* User Profile */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white py-1 pl-1.5 pr-2.5 transition-colors hover:bg-slate-50"
              aria-label="User profile menu"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-slate-800 text-xs font-bold text-white">
                CG
              </div>
              <div className="hidden text-left xl:block">
                <p className="text-xs font-semibold leading-none text-slate-900">
                  Cestrix Admin
                </p>
                <p className="mt-0.5 text-[10px] leading-none text-slate-500">
                  Sales Ops
                </p>
              </div>
              <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50">
                <div className="border-b border-slate-100 px-3 py-2">
                  <p className="text-xs font-semibold text-slate-900">
                    Cestrix Group Workspace
                  </p>
                  <p className="text-[11px] text-slate-500">
                    crm-ops@cestrixgroup.com
                  </p>
                </div>
                <div className="py-1 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onNavigate('dashboard');
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-500" />
                    Dashboard Overview
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onNavigate('settings');
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Building2 className="h-3.5 w-3.5 text-slate-400" />
                    Workspace Settings
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
