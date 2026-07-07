// ===================== NAVBAR COMPONENT =====================
function renderNavbar(activePage = '') {
  const user = Store.get('user');
  const role = user ? user.role : null;

  const guestLinks = role === 'GUEST' ? `<li><a href="bookings.html" class="${activePage === 'bookings' ? 'active' : ''}">My Bookings</a></li>` : '';
  const ownerLinks = role === 'PROPERTY_OWNER' ? `<li><a href="owner-bookings.html" class="${activePage === 'owner-bookings' ? 'active' : ''}">Manage Stays</a></li>` : '';

  const authLinks = user ? `
    <li><a href="index.html" class="${activePage === 'dashboard' ? 'active' : ''}">Home</a></li>
    <li><a href="listings.html" class="${activePage === 'listings' ? 'active' : ''}">Properties</a></li>
    ${guestLinks}
    ${ownerLinks}
    <li><span class="welcome-text">👋 ${user.username}</span></li>
    <li><button class="btn-logout" id="logoutBtn">Logout</button></li>
  ` : `
    <li><a href="login.html" class="${activePage === 'login' ? 'active' : ''}">Login</a></li>
    <li><a href="register.html" class="${activePage === 'register' ? 'active' : ''}">Register</a></li>
  `;

  const nav = document.getElementById('navbar');
  if (!nav) return;
  nav.innerHTML = `
    <div class="navbar-brand"><a href="${user ? 'index.html' : 'login.html'}">🏡 HostHaven</a></div>
    <ul class="navbar-links" role="navigation">${authLinks}</ul>
  `;

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      AuthService.logout();
      Store.set('user', null);
      redirect('login.html');
    });
  }
}
