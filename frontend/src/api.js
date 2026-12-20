// All backend calls live here. Every action returns { state, message }.
async function call(path, method = 'POST', body) {
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

export const api = {
  state: () => call('/state', 'GET'),
  request: (itemId, days) => call('/rentals', 'POST', { itemId, days }),
  approve: (id) => call(`/rentals/${id}/approve`),
  pickup: (id, otp) => call(`/rentals/${id}/pickup`, 'POST', { otp }),
  ret: (id, otp) => call(`/rentals/${id}/return`, 'POST', { otp }),
  list: (form) => call('/items', 'POST', form),
  reset: () => call('/reset'),
};
