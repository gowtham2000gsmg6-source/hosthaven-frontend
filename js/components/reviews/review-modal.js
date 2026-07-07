// ===================== REVIEW MODAL COMPONENT =====================
function ReviewModalComponent({ booking, onClose, onSuccess }) {
  let selectedRating = 5;

  function getHTML() {
    return `
      <div class="modal-header">
        <h2>Rate your stay at ${booking.listing?.title || 'this property'}</h2>
        <button class="close-btn" id="reviewCloseBtn">×</button>
      </div>
      <div id="reviewModalAlert"></div>
      <div class="form-group">
        <label>Rating</label>
        <div class="star-rating" id="reviewStars">
          ${[1,2,3,4,5].map(n =>
            `<span class="star active" data-val="${n}" role="button" aria-label="Rate ${n} stars">⭐</span>`
          ).join('')}
        </div>
      </div>
      <div class="form-group">
        <label>Comment</label>
        <textarea id="reviewCommentInput" placeholder="Tell us about your experience..." required></textarea>
      </div>
      <button class="btn-primary w-full" id="submitReviewModalBtn">Submit Review</button>`;
  }

  function init(container) {
    container.innerHTML = getHTML();

    container.querySelectorAll('.star').forEach(star => {
      star.addEventListener('click', () => {
        selectedRating = parseInt(star.dataset.val);
        container.querySelectorAll('.star').forEach(s => {
          const v = parseInt(s.dataset.val);
          s.classList.toggle('active', v <= selectedRating);
          s.classList.toggle('inactive', v > selectedRating);
        });
      });
    });

    container.querySelector('#reviewCloseBtn').addEventListener('click', onClose);

    container.querySelector('#submitReviewModalBtn').addEventListener('click', async () => {
      const comment = container.querySelector('#reviewCommentInput').value;
      const alertEl = container.querySelector('#reviewModalAlert');
      if (!comment.trim()) { showAlert(alertEl, 'Please enter a comment.', true); return; }
      try {
        await ReviewService.create({ bookingId: booking.id, rating: selectedRating, comment });
        showAlert(alertEl, 'Review submitted successfully!', false);
        setTimeout(() => { onSuccess && onSuccess(); onClose && onClose(); }, 1200);
      } catch (err) { showAlert(alertEl, err.message, true); }
    });
  }

  return { init };
}
