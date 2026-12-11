function getApiBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, '');
  if (configured) {
    return configured;
  }
  if (process.env.NODE_ENV === 'development') {
    return 'http://localhost:5000';
  }
  throw new Error(
    'NEXT_PUBLIC_API_URL is not configured. Set it in your deployment environment variables.'
  );
}

async function request(endpoint, options = {}) {
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}${endpoint}`;

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch (networkError) {
    const err = new Error(
      'Unable to reach the LeadFlow backend API. Please verify the backend server is running.'
    );
    err.isNetworkError = true;
    throw err;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const err = new Error(
      payload?.message || `Request failed with status ${response.status}`
    );
    err.status = response.status;
    err.details = payload?.details || null;
    throw err;
  }

  return payload;
}

export async function fetchHealth() {
  return request('/api/health', { cache: 'no-store' });
}

export async function fetchStats() {
  const res = await request('/api/stats', { cache: 'no-store' });
  return res.data;
}

export async function fetchLeads(params = {}) {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.status && params.status !== 'All') query.set('status', params.status);
  if (params.service && params.service !== 'All') query.set('service', params.service);
  if (params.sort) query.set('sort', params.sort);
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));

  const qs = query.toString();
  return request(`/api/leads${qs ? `?${qs}` : ''}`, { cache: 'no-store' });
}

export async function fetchLeadById(id) {
  const res = await request(`/api/leads/${id}`, { cache: 'no-store' });
  return res.data;
}

export async function createLead(leadData) {
  const res = await request('/api/leads', {
    method: 'POST',
    body: JSON.stringify(leadData),
  });
  return res;
}

export async function updateLead(id, leadData) {
  const res = await request(`/api/leads/${id}`, {
    method: 'PUT',
    body: JSON.stringify(leadData),
  });
  return res;
}

export async function updateLeadStatus(id, status) {
  const res = await request(`/api/leads/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return res;
}

export async function deleteLead(id) {
  const res = await request(`/api/leads/${id}`, {
    method: 'DELETE',
  });
  return res;
}
