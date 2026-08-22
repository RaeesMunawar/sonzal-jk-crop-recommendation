// VITE_API_URL is baked in at build time from frontend/.env.production
// In dev, it's empty so Vite proxy forwards /api → localhost:4500
const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = {
  async request(method, endpoint, data = null, token = null) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const options = { method, headers };
    if (data) options.body = JSON.stringify(data);

    let response;
    try {
      response = await fetch(`${API_URL}${endpoint}`, options);
    } catch (networkErr) {
      const err = new Error('Cannot reach the server. Check your connection or backend URL.');
      err.status = 0;
      throw err;
    }

    // Parse JSON only if content-type says so
    let json = {};
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      try {
        json = await response.json();
      } catch {
        json = { message: `Server returned invalid JSON (status ${response.status})` };
      }
    }

    if (!response.ok) {
      const err = new Error(json.message || `Request failed with status ${response.status}`);
      err.status = response.status;
      err.code = json.code;
      err.errors = json.errors;
      throw err;
    }

    return json;
  },

  get:   (endpoint, token)       => api.request('GET',   endpoint, null, token),
  post:  (endpoint, data, token) => api.request('POST',  endpoint, data, token),
  put:   (endpoint, data, token) => api.request('PUT',   endpoint, data, token),
  patch: (endpoint, data, token) => api.request('PATCH', endpoint, data, token),
};

// Token management
const TokenManager = {
  getAccessToken:  () => sessionStorage.getItem('accessToken'),
  getRefreshToken: () => localStorage.getItem('refreshToken'),
  setTokens(access, refresh) {
    if (access)  sessionStorage.setItem('accessToken', access);
    if (refresh) localStorage.setItem('refreshToken', refresh);
  },
  clearTokens() {
    sessionStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },
  getUser() {
    try { return JSON.parse(localStorage.getItem('user')); }
    catch { return null; }
  },
  setUser: (user) => localStorage.setItem('user', JSON.stringify(user)),
};

// Safe token extractor — won't crash if response shape is unexpected
function extractTokens(res) {
  const d = res?.data;
  if (!d) throw new Error('Unexpected response from server. Please try again.');
  return {
    accessToken:  d.accessToken  || null,
    refreshToken: d.refreshToken || null,
    user:         d.user         || null,
  };
}

// Auth service
const AuthService = {
  async register(data) {
    const res = await api.post('/auth/register', data);
    const { accessToken, refreshToken, user } = extractTokens(res);
    TokenManager.setTokens(accessToken, refreshToken);
    if (user) TokenManager.setUser(user);
    return res;
  },

  async login(data) {
    const res = await api.post('/auth/login', data);
    // 2FA required — backend won't send tokens yet
    if (res.requiresTwoFactor) return res;
    const { accessToken, refreshToken, user } = extractTokens(res);
    TokenManager.setTokens(accessToken, refreshToken);
    if (user) TokenManager.setUser(user);
    return res;
  },

  async verifyTwoFactor(data) {
    const res = await api.post('/auth/verify-2fa', data);
    const { accessToken, refreshToken, user } = extractTokens(res);
    TokenManager.setTokens(accessToken, refreshToken);
    if (user) TokenManager.setUser(user);
    return res;
  },

  async refreshToken() {
    const refreshToken = TokenManager.getRefreshToken();
    if (!refreshToken) throw new Error('No refresh token available');
    const res = await api.post('/auth/refresh-token', { refreshToken });
    const d = res?.data;
    if (!d?.accessToken) throw new Error('Refresh failed — please sign in again');
    TokenManager.setTokens(d.accessToken, d.refreshToken);
    return res;
  },

  async logout() {
    try {
      const token        = TokenManager.getAccessToken();
      const refreshToken = TokenManager.getRefreshToken();
      await api.post('/auth/logout', { refreshToken }, token);
    } finally {
      TokenManager.clearTokens();
    }
  },

  async getMe() {
    const token = TokenManager.getAccessToken();
    return api.get('/auth/me', token);
  },

  async setupTwoFactor() {
    const token = TokenManager.getAccessToken();
    return api.post('/auth/2fa/setup', {}, token);
  },

  async enableTwoFactor(totpToken) {
    const token = TokenManager.getAccessToken();
    return api.post('/auth/2fa/enable', { token: totpToken }, token);
  },

  async changePassword(data) {
    const token = TokenManager.getAccessToken();
    return api.put('/auth/change-password', data, token);
  },
};

export { api, AuthService, TokenManager };
