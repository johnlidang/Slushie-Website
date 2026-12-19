import { getProductById, escapeAttr } from '../data/products.js';

export function createProductModalController({ onRequestInfo }) {
  const dialog = document.getElementById('product-modal');
  const contentContainer = document.getElementById('product-modal-content');

  let activeProduct = null;
  let lastTriggerEl = null;

  function renderModal() {
    if (!activeProduct) return;

    const product = activeProduct;
    const availabilityText =
      product.availabilityLabel ||
      (product.category === 'machines'
        ? 'Ready for District Placement'
        : 'Stocked in Elk Grove Hub');

    const badgesHtml = product.badges
      .map((badge) => {
        const lower = badge.toLowerCase();
        const cls =
          lower.includes('100%') || lower.includes('smart snacks')
            ? 'badge-green'
            : lower.includes('nsf') || lower.includes('popular')
              ? 'badge-navy'
              : 'badge-blue';
        return `<span class="badge ${cls}">${badge}</span>`;
      })
      .join('');

    const specsHtml = product.specs
      .map(
        (spec) => `
        <div class="spec-row">
          <dt>${spec.label}</dt>
          <dd>${spec.value}</dd>
        </div>
      `
      )
      .join('');

    const isMachine = product.category === 'machines';
    const programHeading = isMachine
      ? 'Consortium Equipment Placement Coverage'
      : product.smartSnacks
        ? 'USDA Smart Snacks Consortium Supply'
        : 'District Route Supply & Maintenance';
    const programSummary = isMachine
      ? 'Placed directly in participating California K-12 cafeterias—complete with Elk Grove delivery, installation, Brix calibration, preventative gasket service, and complimentary loaner support.'
      : product.smartSnacks
        ? 'Supplied on predictable Elk Grove & Northern California district routes with complete Product Formulation Statements (PFS) and 1/2-cup fruit crediting documentation.'
        : 'Stocked locally in our Elk Grove warehouse and coordinated with your scheduled district route deliveries.';
    const ctaLabel = isMachine
      ? 'Request Machine Placement'
      : 'Request Program Info & Sample Kit';

    contentContainer.innerHTML = `
      <div class="modal-header">
        <span class="modal-sku-tag">SKU: ${product.sku} • ${escapeAttr(availabilityText)}</span>
        <button type="button" class="icon-close-btn" data-modal-close aria-label="Close specifications">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div class="modal-content-grid">
        <div class="modal-image-panel">
          <div class="modal-badges">${badgesHtml}</div>
          <div class="modal-image-stage">
            <img src="${product.image}" alt="${escapeAttr(product.name)}" />
          </div>
          <div class="quick-specs">
            ${product.quickSpecs
              .map(
                (s) => `
              <div class="quick-spec-cell">
                <span class="quick-spec-label">${s.label}</span>
                <span class="quick-spec-value">${s.value}</span>
              </div>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="modal-details-panel">
          <h2 id="modal-product-title" class="modal-title">${product.name}</h2>
          <p class="modal-desc">${product.shortDesc}</p>

          <div class="modal-program-box">
            <div class="modal-program-kicker">${escapeAttr(programHeading)}</div>
            <p class="modal-program-summary">${escapeAttr(programSummary)}</p>
            <div class="modal-program-actions">
              <button type="button" class="btn btn-primary" data-modal-action="request-info">
                ${ctaLabel}
              </button>
            </div>
          </div>

          <h3 class="modal-section-heading">Specifications &amp; Compliance</h3>
          <dl class="spec-list">${specsHtml}</dl>
        </div>
      </div>
    `;
  }

  function open(productId, triggerEl = null) {
    const found = getProductById(productId);
    if (!found) return;
    activeProduct = found;
    lastTriggerEl = triggerEl || document.activeElement;
    renderModal();
    if (!dialog.open) {
      dialog.showModal();
    }
    contentContainer.querySelector('[data-modal-close]')?.focus();
  }

  function close() {
    if (dialog.open) {
      dialog.close();
    }
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  contentContainer.addEventListener('click', (event) => {
    if (event.target.closest('[data-modal-close]')) {
      close();
      return;
    }

    const actionBtn = event.target.closest('[data-modal-action="request-info"]');
    if (actionBtn && activeProduct) {
      const productToRequest = activeProduct;
      const triggerToRestore = lastTriggerEl;
      dialog.close();
      onRequestInfo(productToRequest, triggerToRestore);
    }
  });

  // Backdrop click to close native <dialog>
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

  return { open, close };
}
