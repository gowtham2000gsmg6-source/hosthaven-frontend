// ===================== LISTING CARD COMPONENT =====================
const LISTING_IMAGES = [
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1449844908441-8829872d2607?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1519974719765-e6559eac2575?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=800&q=80&auto=format&fit=crop',
];
function listingImage(item) {
  if (item && typeof item === 'object' && item.imageUrl) return item.imageUrl;
  const id = (item && typeof item === 'object') ? item.id : item;
  const idx = Math.abs(Number(id) || 0) % LISTING_IMAGES.length;
  return LISTING_IMAGES[idx];
}

function renderListingCard(item, user, bookings = []) {
  const existingBooking = bookings.find(b => b.listing?.id === item.id && b.status !== 'CANCELLED');

  let actionBtns = `<a href="listing-detail.html?id=${item.id}" class="btn-secondary btn-sm">View</a>`;

  if (user.role === 'GUEST') {
    if (existingBooking) {
      const label = existingBooking.status === 'PENDING' ? '⏳ Pending' : '✓ Booked';
      actionBtns += ` <button class="btn-disabled btn-sm" disabled>${label}</button>`;
    } else {
      actionBtns += ` <button class="btn-primary btn-sm book-btn" data-id="${item.id}">Book Now</button>`;
    }
  }

  if (user.role === 'HOSPITALITY_ADMIN') {
    actionBtns += `
      <button class="btn-warning btn-sm edit-btn" data-id="${item.id}">Edit</button>
      <button class="btn-danger btn-sm delete-btn" data-id="${item.id}">Delete</button>`;
  }

  return `
    <div class="listing-card" data-id="${item.id}">
      <div class="listing-card-thumb">
        <img src="${listingImage(item)}" alt="${item.title}" loading="lazy" onerror="this.onerror=null;this.src='${listingImage(item.id)}';"/>
        <div class="thumb-overlay"></div>
        <div class="status-pip"><span class="pip-dot"></span>${item.status === 'ACTIVE' ? 'Available' : item.status}</div>
      </div>
      <div class="listing-card-body">
        <h3>${item.title}</h3>
        <div class="listing-card-address">📍 ${item.address}</div>
        <div class="listing-card-meta">
          <div class="listing-card-price">${formatPrice(item.basePrice)} <span>/ night</span></div>
          <div class="listing-card-rating">⭐ ${item.averageRating || '0.00'}</div>
        </div>
        <div style="margin-bottom:0.75rem">${statusBadge(item.status)}</div>
        <div class="listing-card-actions">${actionBtns}</div>
      </div>
    </div>`;
}
