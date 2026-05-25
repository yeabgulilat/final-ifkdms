const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// ── Token management ──
function getAccessToken() {
  return localStorage.getItem('ibkdms_access_token') || null;
}

function getRefreshToken() {
  return localStorage.getItem('ibkdms_refresh_token') || null;
}

function setAccessToken(token) {
  if (token) {
    localStorage.setItem('ibkdms_access_token', token);
  } else {
    localStorage.removeItem('ibkdms_access_token');
  }
}

function setRefreshToken(token) {
  if (token) {
    localStorage.setItem('ibkdms_refresh_token', token);
  } else {
    localStorage.removeItem('ibkdms_refresh_token');
  }
}

function clearAllTokens() {
  localStorage.removeItem('ibkdms_access_token');
  localStorage.removeItem('ibkdms_refresh_token');
  localStorage.removeItem('ibkdms_user');
}

// ── Token refresh logic ──
let isRefreshing = false;
let refreshSubscribers = [];

function subscribeTokenRefresh(callback) {
  refreshSubscribers.push(callback);
}

function onTokenRefreshed(token) {
  refreshSubscribers.forEach(callback => callback(token));
  refreshSubscribers = [];
}

async function refreshAccessToken() {
  if (isRefreshing) {
    return new Promise(resolve => {
      subscribeTokenRefresh(token => resolve(token));
    });
  }

  isRefreshing = true;
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    clearAllTokens();
    window.location.href = '/login';
    return null;
  }

  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });

    if (!res.ok) {
      if (res.status === 401) {
        clearAllTokens();
        window.location.href = '/login';
      }
      throw new Error('Token refresh failed');
    }

    const data = await res.json();
    setAccessToken(data.accessToken);
    isRefreshing = false;
    onTokenRefreshed(data.accessToken);
    return data.accessToken;
  } catch (err) {
    isRefreshing = false;
    clearAllTokens();
    window.location.href = '/login';
    return null;
  }
}

// ── Main request function ──
async function request(method, path, data, isFormData = false) {
  let token = getAccessToken();
  
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!isFormData) headers['Content-Type'] = 'application/json';

  let res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: data
      ? isFormData
        ? data
        : JSON.stringify(data)
      : undefined,
  });

  // Handle 401 - try to refresh token
  if (res.status === 401 && !path.includes('/auth/')) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      headers['Authorization'] = `Bearer ${newToken}`;
      res = await fetch(`${BASE_URL}${path}`, {
        method,
        headers,
        body: data
          ? isFormData
            ? data
            : JSON.stringify(data)
          : undefined,
      });
    }
  }

  let json;
  try {
    json = await res.json();
  } catch (e) {
    json = { message: 'Invalid response from server' };
  }

  if (!res.ok) {
    const errorMessage = json.message || 'Request failed';
    const error = new Error(errorMessage);
    error.status = res.status;
    error.errors = json.errors || [];
    throw error;
  }

  // Support both { success: true, data: ... } and { success: true, ... } formats
  if (json.success === false) {
    const error = new Error(json.message || 'Request failed');
    error.errors = json.errors || [];
    throw error;
  }

  // Return data if it exists, otherwise return full response
  return json.data !== undefined ? { ...json, data: json.data } : json;
}

// ── API methods ──
const api = {
  get:        (path)             => request('GET',    path),
  post:       (path, data, form) => request('POST',   path, data, form),
  patch:      (path, data)       => request('PATCH',  path, data),
  put:        (path, data)       => request('PUT',    path, data),
  delete:     (path)             => request('DELETE', path),
  upload:     (path, formData)   => request('POST',   path, formData, true),
  setToken:   setAccessToken,
  setRefreshToken,
  getToken:   getAccessToken,
  clearTokens: clearAllTokens,
};

export default api;