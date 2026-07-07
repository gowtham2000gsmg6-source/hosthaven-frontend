// ===================== SIMPLE STORE (Pub/Sub) =====================
const Store = (() => {
  const state = {
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    listings: [],
    bookings: [],
    reviews: [],
    owners: [],
    isLoading: false,
    message: '',
    isError: false,
  };
  const listeners = {};

  function get(key) { return state[key]; }

  function set(key, value) {
    state[key] = value;
    if (listeners[key]) listeners[key].forEach(fn => fn(value));
    if (listeners['*']) listeners['*'].forEach(fn => fn({ key, value }));
  }

  function subscribe(key, fn) {
    if (!listeners[key]) listeners[key] = [];
    listeners[key].push(fn);
    return () => { listeners[key] = listeners[key].filter(f => f !== fn); };
  }

  function setLoading(v) { set('isLoading', v); }
  function setMessage(msg, isError = false) {
    set('message', msg);
    set('isError', isError);
  }
  function clearMessage() { set('message', ''); set('isError', false); }

  return { get, set, subscribe, setLoading, setMessage, clearMessage };
})();

// ===================== HELPERS =====================
function redirect(page) { window.location.href = page; }

function requireAuth() {
  const user = Store.get('user');
  if (!user) redirect('login.html');
  return user;
}

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatPrice(p) {
  return '₹' + Number(p).toLocaleString('en-IN');
}

function statusBadge(status) {
  return `<span class="status-badge ${(status || '').toLowerCase()}">${status || ''}</span>`;
}

function showAlert(containerEl, msg, isError = false) {
  containerEl.innerHTML = `<div class="alert ${isError ? 'alert-error' : 'alert-success'}">${msg}</div>`;
  setTimeout(() => { containerEl.innerHTML = ''; }, 4000);
}

function spinner() {
  return `<div class="spinner-wrap"><div class="spinner"></div></div>`;
}
