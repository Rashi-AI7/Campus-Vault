// All backend calls live here. Every action returns { state, message }.
export const session = {
  get: () => localStorage.getItem('cv_token'),
  set: (t) => (t ? localStorage.setItem('cv_token', t) : localStorage.removeItem('cv_token')),
};

async function call(path, method = 'POST', body) {
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.get()}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Something went wrong.'), { status: res.status });
  return data;
}

export const api = {
  signup: (form) => call('/signup', 'POST', form),
  login: (form) => call('/login', 'POST', form),
  logout: () => call('/logout'),
  state: () => call('/state', 'GET'),
  request: (itemId, days) => call('/rentals', 'POST', { itemId, days }),
  approve: (id) => call(`/rentals/${id}/approve`),
  pickup: (id, otp) => call(`/rentals/${id}/pickup`, 'POST', { otp }),
  ret: (id, otp) => call(`/rentals/${id}/return`, 'POST', { otp }),
  list: (form) => call('/items', 'POST', form),
  reset: () => call('/reset'),
};
