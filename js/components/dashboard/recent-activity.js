// ===================== RECENT ACTIVITY COMPONENT =====================
function renderRecentActivity(bookings) {
  const icons = { PENDING: '⏳', CONFIRMED: '✅', CHECKED_IN: '🏠', COMPLETED: '🎉', CANCELLED: '❌' };
  const recent = [...bookings].sort((a, b) => b.id - a.id).slice(0, 5);

  const items = recent.length
    ? recent.map(b => `
        <div class="activity-item">
          <div class="activity-icon">${icons[b.status] || '📋'}</div>
          <div class="activity-info">
            <div class="a-title">${b.listing?.title || 'Booking #' + b.id}</div>
            <div class="a-date">${statusBadge(b.status)} · ${formatDate(b.checkInDate)}</div>
          </div>
        </div>`).join('')
    : '<p class="text-muted">No recent activity found.</p>';

  return `
    <div class="activity-card">
      <h3>🕐 Recent Activity</h3>
      ${items}
    </div>`;
}
