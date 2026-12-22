// All backend calls live here. Every action returns { state, message }.
const KEY = 'campusvault_token';
export const session = {
  get: () => { try { return localStorage.getItem(KEY); } catch { return null; } },
  set: (t) => { try { if (t) localStorage.setItem(KEY, t); else localStorage.removeItem(KEY); } catch { /* storage unavailable */ } },
};

async function call(path, method = 'POST', body) {
  const token = session.get();
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.error || 'Something went wrong.'); e.status = res.status; throw e; }
  return data;
}

export const api = {
  login: (email, password) => call('/auth/login', 'POST', { email, password }),
  signup: (name, email, password) => call('/auth/signup', 'POST', { name, email, password }),
  logout: () => call('/auth/logout'),
  state: () => call('/state', 'GET'),
  request: (itemId, days) => call('/rentals', 'POST', { itemId, days }),
  approve: (id) => call(`/rentals/${id}/approve`),
  pickup: (id, otp) => call(`/rentals/${id}/pickup`, 'POST', { otp }),
  ret: (id, otp) => call(`/rentals/${id}/return`, 'POST', { otp }),
  list: (form) => call('/items', 'POST', form),
  reset: () => call('/reset'),
};
