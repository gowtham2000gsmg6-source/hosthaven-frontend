// ===================== OCCUPANCY CHART COMPONENT =====================
function renderOccupancyChart(bookings) {
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const counts = [0, 0, 0, 0, 0, 0];
  bookings.forEach(b => {
    const m = new Date(b.checkInDate).getMonth();
    if (m < 6) counts[m]++;
  });
  const max = Math.max(...counts, 1);
  return `
    <div class="chart-card">
      <h3>📊 Monthly Occupancy Trend</h3>
      <div class="chart-bars">
        ${MONTHS.map((m, i) => {
          const pct = Math.round((counts[i] / max) * 100);
          return `
            <div class="chart-bar-wrap">
              <div class="chart-bar-val">${counts[i]}</div>
              <div class="chart-bar" style="height:${Math.max(pct, 4)}%"></div>
              <div class="chart-bar-label">${m}</div>
            </div>`;
        }).join('')}
      </div>
    </div>`;
}
