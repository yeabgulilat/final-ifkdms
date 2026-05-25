const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const USE_COOKIE_AUTH = import.meta.env.VITE_USE_COOKIE_AUTH === 'true';

function getToken() {
  if (USE_COOKIE_AUTH) return null;
  return localStorage.getItem('ibkdms_access_token') || null;
}

function getRefreshToken() {
  if (USE_COOKIE_AUTH) return null;
  return localStorage.getItem('ibkdms_refresh_token') || null;
}

function handleUnauthorized() {
  if (!USE_COOKIE_AUTH) {
    localStorage.removeItem('ibkdms_access_token');
    localStorage.removeItem('ibkdms_refresh_token');
  }
  window.dispatchEvent(new CustomEvent('ibkdms:session-expired'));
}

const normalizeData = (val) => {
  if (Array.isArray(val)) {
    return val.map(normalizeData);
  }
  if (val && typeof val === 'object') {
    if (val._id && !val.id) {
      val.id = String(val._id);
    }
    for (const key in val) {
      val[key] = normalizeData(val[key]);
    }
  }
  return val;
};

async function tryRefreshToken() {
  const refreshToken = getRefreshToken();
  const body = refreshToken ? { refreshToken } : undefined;
  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: body ? JSON.stringify(body) : '{}',
    });
    if (!res.ok) return false;
    const json = await res.json();
    if (json.accessToken) api.setToken(json.accessToken);
    return true;
  } catch (err) {
    return false;
  }
}

async function request(method, path, data, isFormData = false, retry = true) {
  const token = getToken();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!isFormData) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: data ? (isFormData ? data : JSON.stringify(data)) : undefined,
  });

  if (res.status === 401 && path !== '/auth/login' && path !== '/auth/register' && retry) {
    const refreshed = await tryRefreshToken();
    if (refreshed) return request(method, path, data, isFormData, false);
    handleUnauthorized();
    throw new Error('Session expired. Please sign in again.');
  }

  let json = {};
  const contentType = res.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    try {
      json = await res.json();
    } catch (e) {
      // ignore
    }
  } else {
    const text = await res.text().catch(() => '');
    throw new Error(text || `Request failed with status ${res.status}`);
  }

  if (!res.ok) throw new Error(json.message || `Request failed with status ${res.status}`);
  return normalizeData(json);
}

const api = {
  get: (path) => request('GET', path),
  post: (path, data, form) => request('POST', path, data, form),
  patch: (path, data) => request('PATCH', path, data),
  put: (path, data) => request('PUT', path, data),
  delete: (path) => request('DELETE', path),
  upload: (path, formData) => request('POST', path, formData, true),
  useCookieAuth: USE_COOKIE_AUTH,

  setToken: (token) => {
    if (USE_COOKIE_AUTH) return;
    if (token) localStorage.setItem('ibkdms_access_token', token);
    else localStorage.removeItem('ibkdms_access_token');
  },

  setRefreshToken: (token) => {
    if (USE_COOKIE_AUTH) return;
    if (token) localStorage.setItem('ibkdms_refresh_token', token);
    else localStorage.removeItem('ibkdms_refresh_token');
  },

  clearTokens: () => {
    if (!USE_COOKIE_AUTH) {
      localStorage.removeItem('ibkdms_access_token');
      localStorage.removeItem('ibkdms_refresh_token');
    }
  },
};

export default api;
