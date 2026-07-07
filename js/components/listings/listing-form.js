// ===================== LISTING FORM COMPONENT =====================
function ListingFormComponent(options = {}) {
  const { onSuccess, onClose, editingListing = null } = options;
  const isEdit = !!editingListing;

  function getHTML() {
    return `
      <div class="modal-header">
        <h2>${isEdit ? 'Edit Listing' : 'Create New Listing'}</h2>
        <button class="close-btn" id="listingFormClose">×</button>
      </div>
      <div id="listingFormAlert"></div>
      <form id="listingFormInner">
        <div class="form-group">
          <label>Title</label>
          <input type="text" name="title" placeholder="Cozy Beachfront Villa" required value="${isEdit ? editingListing.title : ''}"/>
        </div>
        <div class="form-group">
          <label>Description</label>
          <textarea name="description" placeholder="Describe your property...">${isEdit ? editingListing.description : ''}</textarea>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Address</label>
            <input type="text" name="address" placeholder="123 Ocean Drive, Miami" required value="${isEdit ? editingListing.address : ''}"/>
          </div>
          <div class="form-group">
            <label>Base Price (₹/night)</label>
            <input type="number" name="basePrice" placeholder="150" required value="${isEdit ? editingListing.basePrice : ''}"/>
          </div>
        </div>
        <div class="form-group">
          <label>Owner</label>
          <select name="ownerId" id="ownerSelect" required>
            <option value="">Select an owner</option>
          </select>
        </div>
        <div class="form-group">
          <label>Benefits</label>
          <textarea name="benefits" placeholder="WiFi, Pool, AC, Kitchen...">${isEdit ? (editingListing.benefits || '') : ''}</textarea>
        </div>
        <div class="form-group">
          <label>Villa Picture URL</label>
          <input type="url" name="imageUrl" placeholder="https://example.com/your-villa.jpg" value="${isEdit ? (editingListing.imageUrl || '') : ''}"/>
          <small class="form-hint">Paste a link to a photo of the villa. Leave blank to use a default photo.</small>
        </div>
        <div class="form-group" id="imagePreviewWrap" style="display:${isEdit && editingListing.imageUrl ? 'block' : 'none'}">
          <img id="imagePreview" src="${isEdit ? (editingListing.imageUrl || '') : ''}" alt="Villa preview" style="max-width:100%;border-radius:8px;max-height:200px;object-fit:cover"/>
        </div>
        <button type="submit" class="btn-primary w-full">${isEdit ? 'Update Listing' : 'Publish Listing'}</button>
      </form>`;
  }

  async function init(container) {
    container.innerHTML = getHTML();

    // Load owners
    try {
      const owners = await ListingService.getOwners();
      const sel = container.querySelector('#ownerSelect');
      sel.innerHTML = '<option value="">Select an owner</option>' +
        owners.map(o => `<option value="${o.id}" ${isEdit && editingListing.owner?.id === o.id ? 'selected' : ''}>${o.fullName} (@${o.username})</option>`).join('');
    } catch (e) { console.error(e); }

    container.querySelector('#listingFormClose').addEventListener('click', onClose);

    const urlInput = container.querySelector('input[name="imageUrl"]');
    const previewWrap = container.querySelector('#imagePreviewWrap');
    const previewImg = container.querySelector('#imagePreview');
    urlInput.addEventListener('input', () => {
      const url = urlInput.value.trim();
      if (url) {
        previewImg.src = url;
        previewWrap.style.display = 'block';
      } else {
        previewWrap.style.display = 'none';
      }
    });

    container.querySelector('#listingFormInner').addEventListener('submit', async (e) => {
      e.preventDefault();
      const alertEl = container.querySelector('#listingFormAlert');
      const data = Object.fromEntries(new FormData(e.target));
      data.basePrice = parseFloat(data.basePrice);
      data.ownerId   = parseInt(data.ownerId) || null;

      const btn = e.target.querySelector('button[type="submit"]');
      btn.disabled = true;

      try {
        if (isEdit) {
          await ListingService.update(editingListing.id, data);
          showAlert(alertEl, 'PropertyListing updated successfully.', false);
        } else {
          await ListingService.create(data);
          showAlert(alertEl, 'PropertyListing created successfully.', false);
        }
        setTimeout(() => { onSuccess && onSuccess(); onClose && onClose(); }, 2000);
      } catch (err) {
        if (err.status === 409)
          showAlert(alertEl, 'A listing with this title already exists.', true);
        else
          showAlert(alertEl, err.message || 'Failed to save listing.', true);
        btn.disabled = false;
      }
    });
  }

  return { init };
}
