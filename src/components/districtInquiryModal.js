import { STORE_CONFIG } from '../data/storeConfig.js';
import { escapeAttr } from '../data/products.js';
import { submitDistrictInquiry } from '../services/storeApi.js';

const REQUEST_OPTIONS = [
  {
    id: 'need-placement',
    value: 'Machine Placement Program',
    title: 'Machine Placement Program',
    desc: 'Commercial 1, 2, or 3-bowl slushie dispensers placed & maintained at your campuses',
  },
  {
    id: 'need-sample-kit',
    value: 'Free Sample Kit',
    title: 'Free Sample Kit',
    desc: 'Complimentary USDA Smart Snacks 100% fruit juice tasting kit for your nutrition team',
  },
  {
    id: 'need-w9-pfs',
    value: 'W-9 & Smart Snacks PFS Packet',
    title: 'W-9 & Smart Snacks PFS Packet',
    desc: 'Signed W-9, CDE/USDA Product Formulation Statements & 1/2-cup fruit crediting sheets',
  },
  {
    id: 'need-piggyback',
    value: 'Consortium / Piggyback Bid Info',
    title: 'Consortium / Piggyback Bid Info',
    desc: 'California K-12 consortium participation & eligible piggyback contract documentation',
  },
];

const DEFAULT_PRESET_NEEDS = [
  'Machine Placement Program',
  'Consortium / Piggyback Bid Info',
];

export function createDistrictInquiryModalController() {
  const dialog = document.getElementById('district-inquiry-modal');
  const contentContainer = document.getElementById('district-inquiry-content');

  let isSubmitting = false;
  let errorMsg = '';
  let confirmation = null;
  let lastTriggerEl = null;
  let formState = {
    districtName: '',
    contactNameTitle: '',
    workEmail: '',
    phone: '',
    campusCount: '1–3 Campuses',
    message: '',
    requestedItems: [...DEFAULT_PRESET_NEEDS],
    modalTitle: 'Partner With Us / Join the Consortium',
  };

  function captureFormValues() {
    const districtInput = document.getElementById('inq-district-name');
    if (!districtInput) return;

    formState.districtName = districtInput.value || '';
    formState.contactNameTitle = document.getElementById('inq-contact-name')?.value || '';
    formState.workEmail = document.getElementById('inq-email')?.value || '';
    formState.phone = document.getElementById('inq-phone')?.value || '';
    formState.campusCount = document.getElementById('inq-campuses')?.value || '1–3 Campuses';
    formState.message = document.getElementById('inq-message')?.value || '';
    formState.requestedItems = Array.from(
      contentContainer.querySelectorAll('input[name="inq-needs"]:checked')
    ).map((el) => el.value);
  }

  function renderForm() {
    if (!contentContainer) return;

    if (confirmation) {
      const requestedList = Array.isArray(confirmation.requestedItems)
        ? confirmation.requestedItems
        : [];
      const badgesHtml = requestedList
        .map((item) => `<span class="badge badge-blue">${escapeAttr(item)}</span>`)
        .join('');

      contentContainer.innerHTML = `
        <div class="modal-header">
          <span class="modal-sku-tag">Consortium Partnership • ${escapeAttr(STORE_CONFIG.brandName)}</span>
          <button type="button" class="icon-close-btn" data-inquiry-close aria-label="Close inquiry modal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div class="inquiry-modal-body">
          <div class="order-confirmation-card">
            <div class="confirm-badges">
              <span class="badge badge-green">Consortium Request Received</span>
              ${badgesHtml}
            </div>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#15803d" stroke-width="2.2" aria-hidden="true">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <h2 id="inquiry-modal-title" style="margin: 10px 0 6px; font-family: var(--font-display); color: var(--green-text);">
              Thank You — Consortium Proposal Request Received
            </h2>
            <p>
              Our Elk Grove K-12 school nutrition team will follow up within 1 business day with your requested consortium documents, equipment placement options, and sample kit details.
            </p>
            <div class="order-ref-box">
              <div><strong>Reference #:</strong> ${escapeAttr(confirmation.refId)}</div>
              <div><strong>School District:</strong> ${escapeAttr(confirmation.districtName)}</div>
              <div><strong>Contact:</strong> ${escapeAttr(confirmation.contactNameTitle)}</div>
              <div><strong>Work Email:</strong> ${escapeAttr(confirmation.workEmail)}</div>
              <div><strong>Phone:</strong> ${escapeAttr(confirmation.phone)}</div>
              <div><strong>Campuses:</strong> ${escapeAttr(confirmation.campusCount)}</div>
              <div><strong>Requested Items:</strong> ${escapeAttr(requestedList.join(', ') || 'General Program Info')}</div>
            </div>
            <p style="font-size: 0.8125rem; color: var(--text-secondary); margin-bottom: 16px;">
              Need immediate assistance? Call our Elk Grove office at <strong>${escapeAttr(STORE_CONFIG.phone)}</strong> or email <strong>${escapeAttr(STORE_CONFIG.email)}</strong>.
            </p>
            <button type="button" class="btn btn-navy btn-lg" style="width:100%;" data-inquiry-close>
              Done
            </button>
          </div>
        </div>
      `;
      return;
    }

    const campusOptions = ['1–3 Campuses', '4–10 Campuses', '11–25 Campuses', '26+ Campuses']
      .map(
        (opt) =>
          `<option value="${escapeAttr(opt)}" ${formState.campusCount === opt ? 'selected' : ''}>${escapeAttr(opt)}</option>`
      )
      .join('');

    const needsCheckboxesHtml = REQUEST_OPTIONS.map((opt) => {
      const checked = formState.requestedItems.includes(opt.value) ? 'checked' : '';
      return `
        <label class="inquiry-need-option" for="${escapeAttr(opt.id)}">
          <input type="checkbox" id="${escapeAttr(opt.id)}" name="inq-needs" value="${escapeAttr(opt.value)}" ${checked} />
          <span>
            <strong>${escapeAttr(opt.title)}</strong>
            <small>${escapeAttr(opt.desc)}</small>
          </span>
        </label>
      `;
    }).join('');

    contentContainer.innerHTML = `
      <div class="modal-header">
        <div>
          <span class="modal-sku-tag">California K-12 Consortium &amp; Placement Program • 20 Years in Elk Grove, CA</span>
          <h2 id="inquiry-modal-title" class="inquiry-modal-title">
            ${escapeAttr(formState.modalTitle)}
          </h2>
        </div>
        <button type="button" class="icon-close-btn" data-inquiry-close aria-label="Close inquiry modal">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <form id="district-inquiry-form" class="inquiry-modal-body">
        <p class="inquiry-intro">
          Tell us about your California school district. Our Elk Grove team will follow up within 1 business day with consortium or piggyback contract options, machine placement details, and Smart Snacks documentation.
        </p>

        ${errorMsg ? `<div class="cart-error-banner" role="alert">${escapeAttr(errorMsg)}</div>` : ''}

        <div class="inquiry-form-grid">
          <label class="inquiry-field">
            <span>School District Name *</span>
            <input
              type="text"
              id="inq-district-name"
              class="po-input"
              value="${escapeAttr(formState.districtName)}"
              placeholder="e.g., San Juan Unified School District"
              required
            />
          </label>

          <label class="inquiry-field">
            <span>Contact Name &amp; Title *</span>
            <input
              type="text"
              id="inq-contact-name"
              class="po-input"
              value="${escapeAttr(formState.contactNameTitle)}"
              placeholder="e.g., Elena Torres, Director of Child Nutrition"
              required
            />
          </label>

          <div class="inquiry-row-2">
            <label class="inquiry-field">
              <span>Work Email *</span>
              <input
                type="email"
                id="inq-email"
                class="po-input"
                value="${escapeAttr(formState.workEmail)}"
                placeholder="etorres@district.k12.ca.us"
                required
              />
            </label>

            <label class="inquiry-field">
              <span>Phone *</span>
              <input
                type="tel"
                id="inq-phone"
                class="po-input"
                value="${escapeAttr(formState.phone)}"
                placeholder="(916) 555-0188"
                required
              />
            </label>
          </div>

          <label class="inquiry-field">
            <span>Number of Campuses *</span>
            <select id="inq-campuses" class="po-input" required>
              ${campusOptions}
            </select>
          </label>

          <fieldset class="inquiry-needs-fieldset">
            <legend>What does your district need? *</legend>
            <div class="inquiry-needs-grid">
              ${needsCheckboxesHtml}
            </div>
          </fieldset>

          <label class="inquiry-field">
            <span>Additional Notes / Program Goals (Optional)</span>
            <textarea
              id="inq-message"
              class="po-input inquiry-textarea"
              rows="3"
              placeholder="Share target launch semester, campus counts, machine models, or flavor preferences..."
            >${escapeAttr(formState.message)}</textarea>
          </label>
        </div>

        <div class="inquiry-modal-footer">
          <button type="button" class="btn btn-secondary" data-inquiry-close ${isSubmitting ? 'disabled' : ''}>
            Cancel
          </button>
          <button type="submit" class="btn btn-primary btn-lg" id="inq-submit-btn" ${isSubmitting ? 'disabled' : ''}>
            ${isSubmitting ? 'Submitting Request…' : 'Submit Consortium Request'}
          </button>
        </div>
      </form>
    `;
  }

  function open(triggerEl = null, options = {}) {
    if (!dialog) return;
    lastTriggerEl = triggerEl || document.activeElement;
    confirmation = null;
    errorMsg = '';
    isSubmitting = false;

    const presetNeeds =
      Array.isArray(options.presetNeeds) && options.presetNeeds.length
        ? [...options.presetNeeds]
        : [...DEFAULT_PRESET_NEEDS];

    formState = {
      districtName: '',
      contactNameTitle: '',
      workEmail: '',
      phone: '',
      campusCount: '1–3 Campuses',
      message: options.prefillNote || '',
      requestedItems: presetNeeds,
      modalTitle: options.modalTitle || 'Partner With Us / Join the Consortium',
    };

    renderForm();
    if (!dialog.open) {
      dialog.showModal();
    }
    document.getElementById('inq-district-name')?.focus();
  }

  function close() {
    if (!dialog) return;
    if (dialog.open) {
      dialog.close();
    }
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  if (contentContainer && dialog) {
    contentContainer.addEventListener('click', (event) => {
      if (event.target.closest('[data-inquiry-close]')) {
        close();
      }
    });

    contentContainer.addEventListener('submit', async (event) => {
      if (event.target.id !== 'district-inquiry-form') return;
      event.preventDefault();
      if (isSubmitting) return;

      captureFormValues();

      if (formState.requestedItems.length === 0) {
        errorMsg = 'Please select at least one program option your district needs.';
        renderForm();
        return;
      }

      isSubmitting = true;
      errorMsg = '';
      const submitBtn = document.getElementById('inq-submit-btn');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting Request…';
      }

      try {
        confirmation = await submitDistrictInquiry({
          districtName: formState.districtName,
          contactNameTitle: formState.contactNameTitle,
          workEmail: formState.workEmail,
          phone: formState.phone,
          campusCount: formState.campusCount,
          requestedItems: formState.requestedItems,
          message: formState.message,
        });
        isSubmitting = false;
        renderForm();
      } catch (err) {
        isSubmitting = false;
        errorMsg = err?.message || 'Unable to submit request. Please try again.';
        renderForm();
      }
    });

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        close();
      }
    });

    dialog.addEventListener('cancel', () => {
      if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
        setTimeout(() => lastTriggerEl.focus(), 0);
      }
    });
  }

  return { open, close };
}
