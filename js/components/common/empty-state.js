// ===================== EMPTY STATE COMPONENT =====================
function EmptyState({ icon = '🏘️', title, message, actionText, onAction } = {}) {
  const el = document.createElement('div');
  el.className = 'empty-state';
  el.innerHTML = `
    <div class="empty-icon">${icon}</div>
    <h3>${title || 'Nothing here'}</h3>
    ${message ? `<p>${message}</p>` : ''}
    ${actionText ? `<button class="btn-primary empty-action">${actionText}</button>` : ''}
  `;
  if (actionText && onAction) {
    el.querySelector('.empty-action').addEventListener('click', onAction);
  }
  return el;
}
