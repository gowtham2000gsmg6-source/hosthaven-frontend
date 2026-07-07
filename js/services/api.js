// ===================== API SERVICE =====================
const API_BASE = 'https://hosthaven-backend-9ql6.onrender.com/api/';

function getAuthHeaders() {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const headers = { 'Content-Type': 'application/json' };
  if (user && user.token) {
    headers['Authorization'] = `Bearer ${user.token}`;
  }
  return headers;
}

async function request(method, path, body = null) {
  const url = API_BASE + path;
  const options = {
    method,
    headers: getAuthHeaders(),
    mode: 'cors',
  };
  if (body) options.body = JSON.stringify(body);

  let res;
  try {
    res = await fetch(url, options);
  } catch (networkErr) {
    // Network-level failure (backend down, CORS preflight blocked, etc.)
    console.error('[HostHaven] Network error:', networkErr);
    throw {
      status: 0,
      message: `Cannot reach the server at ${url}. Make sure the Spring Boot backend is running on port 8080.`
    };
  }

  if (res.status === 401) {
    localStorage.clear();
    window.location.href = 'login.html';
    return;
  }

  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }

  if (!res.ok) {
    const msg = (typeof data === 'object' && (data.message || data.error)) || text || `HTTP ${res.status}`;
    console.error(`[HostHaven] API error ${res.status} on ${method} ${url}:`, msg);
    throw { status: res.status, message: msg };
  }

  return data;
}

const api = {
  get:    (path)       => request('GET',    path),
  post:   (path, body) => request('POST',   path, body),
  put:    (path, body) => request('PUT',    path, body),
  patch:  (path, body) => request('PATCH',  path, body),
  delete: (path)       => request('DELETE', path),
};

// ===================== AUTH SERVICE =====================
const AuthService = {
  login: async (username, password) => {
    const data = await api.post('auth/login', { username, password });
    if (data && data.token) {
      localStorage.setItem('user', JSON.stringify(data));
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);
    }
    return data;
  },
  register: async (payload) => {
    const data = await api.post('auth/register', payload);
    if (data) localStorage.setItem('user', JSON.stringify(data));
    return data;
  },
  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('role');
  },
  currentUser: () => JSON.parse(localStorage.getItem('user') || 'null'),
};

// ===================== LISTING SERVICE =====================
const ListingService = {
  getAll:       ()          => api.get('listings'),
  getById:      (id)        => api.get(`listings/${id}`),
  getOwners:    ()          => api.get('listings/owners'),
  create:       (data)      => api.post('listings', data),
  update:       (id, data)  => api.put(`listings/${id}`, data),
  updateStatus: (id, status)=> api.patch(`listings/${id}/status?status=${status}`),
  delete:       (id)        => api.delete(`listings/${id}`),
};

// ===================== BOOKING SERVICE =====================
const BookingService = {
  getAll:   ()   => api.get('bookings'),
  getOwner: ()   => api.get('bookings/owner'),
  create:   (d)  => api.post('bookings', d),
  confirm:  (id) => api.post(`bookings/${id}/confirm`),
  cancel:   (id) => api.post(`bookings/${id}/cancel`),
  checkIn:  (id) => api.post(`bookings/${id}/check-in`),
  checkOut: (id) => api.post(`bookings/${id}/check-out`),
  delete:   (id) => api.delete(`bookings/${id}`),
};

// ===================== REVIEW SERVICE =====================
const ReviewService = {
  create:       (data)        => api.post('reviews', data),
  getByListing: (propertyId)  => api.get(`reviews/property/${propertyId}`),
};
