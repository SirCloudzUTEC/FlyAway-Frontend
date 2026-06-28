const BASE = '';  // Vite proxy → localhost:8080

function authHeaders() {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw { status: res.status, data };
  return data;
}

export const api = {
  register: (body) => request('POST', '/users/register', body),
  login: (body) => request('POST', '/auth/login', body),
  currentUser: () => request('GET', '/users/current'),
  searchFlights: (params) => {
    const q = new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([, v]) => v)));
    return request('GET', `/flights/search?${q}`);
  },
  bookFlight: (flightId) => request('POST', '/flights/book', { flightId }),
  getBooking: (id) => request('GET', `/flights/book/${id}`),
};
