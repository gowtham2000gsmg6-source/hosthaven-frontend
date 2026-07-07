// ===================== STAT CARDS COMPONENT =====================
function renderStatCards(listings, bookings, userRole) {
  return `
    <div class="stat-cards-container">
      <div class="stat-card" style="border-left-color:#2563eb">
        <div class="stat-label">Total Properties</div>
        <div class="stat-value">${listings.length}</div>
        <div class="stat-sub">Listed on platform</div>
      </div>
      <div class="stat-card" style="border-left-color:#10b981">
        <div class="stat-label">${userRole === 'GUEST' ? 'My Bookings' : 'Total Reservations'}</div>
        <div class="stat-value">${bookings.length}</div>
        <div class="stat-sub">All reservations</div>
      </div>
      <div class="stat-card" style="border-left-color:#f59e0b">
        <div class="stat-label">Active Stays</div>
        <div class="stat-value">${bookings.filter(b => b.status === 'CONFIRMED').length}</div>
        <div class="stat-sub">Currently confirmed</div>
      </div>
      <div class="stat-card" style="border-left-color:#6366f1">
        <div class="stat-label">Completed Trips</div>
        <div class="stat-value">${bookings.filter(b => b.status === 'COMPLETED').length}</div>
        <div class="stat-sub">Successfully checked out</div>
      </div>
    </div>`;
}
