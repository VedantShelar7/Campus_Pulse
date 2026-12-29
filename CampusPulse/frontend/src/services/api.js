const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(endpoint, options = {}) {
  const config = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  if (config.body && typeof config.body !== 'string') {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || (payload && payload.success === false)) {
    const err = new Error(payload?.error || `Request failed (${response.status})`);
    err.status = response.status;
    err.payload = payload;
    throw err;
  }

  return payload?.data !== undefined ? payload.data : payload;
}

export const authApi = {
  me: () => request('/auth/me'),
  login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
  register: (form) => request('/auth/register', { method: 'POST', body: form }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: { email } }),
};

export const userApi = {
  getProfile: () => request('/users/profile'),
  updateProfile: (data) => request('/users/profile', { method: 'PUT', body: data }),
  changePassword: (data) => request('/users/password', { method: 'PUT', body: data }),
};

export const pollApi = {
  getPublicOverview: () => request('/polls/public'),
  getDashboard: () => request('/polls/dashboard'),
  list: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'ALL') {
        qs.set(k, String(v));
      }
    });
    const query = qs.toString();
    return request(`/polls${query ? `?${query}` : ''}`);
  },
  getById: (id) => request(`/polls/${id}`),
  getResults: (id) => request(`/polls/${id}/results`),
};

export const voteApi = {
  castVote: (pollId, optionId) => request('/votes', { method: 'POST', body: { pollId, optionId } }),
  getHistory: () => request('/votes/history'),
};

export const adminApi = {
  getDashboard: () => request('/admin/dashboard'),
  getAnalytics: () => request('/admin/analytics'),
  listPolls: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'ALL') {
        qs.set(k, String(v));
      }
    });
    const query = qs.toString();
    return request(`/admin/polls${query ? `?${query}` : ''}`);
  },
  createPoll: (data) => request('/admin/polls', { method: 'POST', body: data }),
  updatePoll: (id, data) => request(`/admin/polls/${id}`, { method: 'PUT', body: data }),
  updatePollStatus: (id, status) =>
    request(`/admin/polls/${id}/status`, { method: 'PATCH', body: { status } }),
  deletePoll: (id) => request(`/admin/polls/${id}`, { method: 'DELETE' }),
  listStudents: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'ALL') {
        qs.set(k, String(v));
      }
    });
    const query = qs.toString();
    return request(`/admin/students${query ? `?${query}` : ''}`);
  },
  getStudentHistory: (id) => request(`/admin/students/${id}/history`),
  updateStudentStatus: (id, accountStatus) =>
    request(`/admin/students/${id}/status`, { method: 'PATCH', body: { accountStatus } }),
};
