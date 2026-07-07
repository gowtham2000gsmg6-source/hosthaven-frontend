// ===================== ERROR HANDLER COMPONENT =====================
function renderErrorHandler(containerId, message) {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (!message) { container.innerHTML = ''; return; }
  container.innerHTML = `
    <div class="error-container">
      <div class="error-message">⚠️ ${message}</div>
    </div>`;
}
