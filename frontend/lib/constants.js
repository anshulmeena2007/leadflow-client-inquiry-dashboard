export const LEAD_STATUSES = [
  'New',
  'Contacted',
  'In Progress',
  'Converted',
  'Rejected',
];

export const SERVICE_OPTIONS = [
  'Web Development',
  'Mobile App Development',
  'UI/UX Design',
  'Cloud & DevOps',
  'AI & Automation',
  'SaaS Consulting',
  'E-Commerce Solutions',
  'Digital Strategy',
];

export const STATUS_CONFIG = {
  New: {
    badge: 'bg-sky-50 text-sky-700 border-sky-200/80 ring-sky-500/10',
    dot: 'bg-sky-500',
    bar: 'bg-sky-500',
    description: 'Newly captured inquiry awaiting first touchpoint',
  },
  Contacted: {
    badge: 'bg-violet-50 text-violet-700 border-violet-200/80 ring-violet-500/10',
    dot: 'bg-violet-500',
    bar: 'bg-violet-500',
    description: 'Initial response sent to client',
  },
  'In Progress': {
    badge: 'bg-amber-50 text-amber-700 border-amber-200/80 ring-amber-500/10',
    dot: 'bg-amber-500',
    bar: 'bg-amber-500',
    description: 'Active discovery, scoping, or proposal stage',
  },
  Converted: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 ring-emerald-500/10',
    dot: 'bg-emerald-500',
    bar: 'bg-emerald-500',
    description: 'Closed won client engagement',
  },
  Rejected: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200/80 ring-rose-500/10',
    dot: 'bg-rose-500',
    bar: 'bg-rose-500',
    description: 'Disqualified or declined inquiry',
  },
};

export function formatLeadId(id) {
  return `#LD-${String(id).padStart(4, '0')}`;
}

export function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return formatDate(isoString);
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function escapeCsvField(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportLeadsToCsv(leads) {
  const headers = [
    'Lead ID',
    'Full Name',
    'Email',
    'Phone',
    'Company',
    'Service Interested In',
    'Subject',
    'Message',
    'Status',
    'Inquiry Date',
    'Last Updated',
  ];

  const rows = leads.map((lead) => [
    formatLeadId(lead.id),
    lead.full_name,
    lead.email,
    lead.phone,
    lead.company || '',
    lead.service || '',
    lead.subject || '',
    lead.message || '',
    lead.status,
    formatDateTime(lead.created_at),
    formatDateTime(lead.updated_at),
  ]);

  const csvContent = [
    headers.map(escapeCsvField).join(','),
    ...rows.map((row) => row.map(escapeCsvField).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `leadflow-inquiries-${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
