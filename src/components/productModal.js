import {
  getProductById,
  getActiveTier,
  getEffectiveUnitPrice,
  formatCurrency,
  escapeAttr,
} from '../data/products.js';

export function createProductModalController({ onAddToCart }) {
  const dialog = document.getElementById('product-modal');
  const contentContainer = document.getElementById('product-modal-content');

  let activeProduct = null;
  let currentQty = 1;

  function renderModal() {
    if (!activeProduct) return;

    const product = activeProduct;
    const activeTier = getActiveTier(product, currentQty);
    const unitPrice = getEffectiveUnitPrice(product, currentQty);
    const lineTotal = Math.round(unitPrice * currentQty * 100) / 100;
    const stockQty = Number.isFinite(product.stockQuantity) ? product.stockQuantity : 0;
    const isOutOfStock = stockQty <= 0;
    const stockSummary = isOutOfStock
      ? 'Currently Out of Stock'
      : `${stockQty} ${stockQty === 1 ? product.unitLabel.toLowerCase() : product.unitPlural.toLowerCase()} available (${product.stockStatus})`;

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

    const tiersHtml = (product.bulkTiers || [])
      .map((tier) => {
        const tierUnitPrice =
          Math.round(product.basePrice * (1 - tier.discountPct / 100) * 100) / 100;
        const isCurrent = tier.minQty === activeTier.minQty;
        return `
          <tr
            class="tier-row-btn ${isCurrent ? 'is-current-tier' : ''}"
            data-tier-min="${tier.minQty}"
            title="Click to select ${tier.minQty} ${tier.minQty === 1 ? product.unitLabel : product.unitPlural}"
          >
            <td>${tier.label}</td>
            <td>${tier.discountPct > 0 ? `${tier.discountPct}% Off` : 'Standard'}</td>
            <td><strong>${formatCurrency(tierUnitPrice)}</strong> / ${product.unitLabel}</td>
          </tr>
        `;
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

    contentContainer.innerHTML = `
      <div class="modal-header">
        <span class="modal-sku-tag">SKU: ${product.sku} • ${stockSummary}</span>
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

          <div class="modal-order-box">
            <div class="modal-price-summary">
              <div>
                <span class="modal-live-price">${formatCurrency(unitPrice)}</span>
                <span class="price-unit">/ ${product.unitLabel}</span>
                ${
                  activeTier.discountPct > 0
                    ? `<span class="cart-discount-pill" style="margin-left:8px;">${activeTier.discountPct}% Bulk Tier</span>`
                    : ''
                }
              </div>
              <div class="modal-live-line-total">
                Line Total (${currentQty}): <strong>${formatCurrency(lineTotal)}</strong>
              </div>
            </div>

            <div class="modal-buy-row">
              <div class="qty-stepper" aria-label="Order quantity">
                <button type="button" data-modal-action="dec" aria-label="Decrease quantity">−</button>
                <input
                  type="number"
                  min="1"
                  max="999"
                  value="${currentQty}"
                  id="modal-qty-input"
                  aria-label="Quantity"
                />
                <button type="button" data-modal-action="inc" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" class="btn btn-primary" data-modal-action="add" ${isOutOfStock ? 'disabled' : ''}>
                ${isOutOfStock ? 'Out of Stock' : `Add ${currentQty} ${currentQty === 1 ? product.unitLabel : product.unitPlural} to Order`}
              </button>
            </div>
          </div>

          <h3 class="modal-section-heading">Bulk Volume Pricing (Click a Tier to Apply)</h3>
          <table class="tier-table">
            <thead>
              <tr>
                <th>Order Volume</th>
                <th>Discount</th>
                <th>Unit Price</th>
              </tr>
            </thead>
            <tbody>${tiersHtml}</tbody>
          </table>

          <h3 class="modal-section-heading">Product Specifications</h3>
          <dl class="spec-list">${specsHtml}</dl>
        </div>
      </div>
    `;
  }

  function open(productId) {
    const found = getProductById(productId);
    if (!found) return;
    activeProduct = found;
    currentQty = 1;
    renderModal();
    if (!dialog.open) {
      dialog.showModal();
    }
  }

  function close() {
    if (dialog.open) {
      dialog.close();
    }
  }

  contentContainer.addEventListener('click', (event) => {
    if (event.target.closest('[data-modal-close]')) {
      close();
      return;
    }

    const tierRow = event.target.closest('.tier-row-btn');
    if (tierRow) {
      currentQty = Math.max(1, parseInt(tierRow.dataset.tierMin, 10) || 1);
      renderModal();
      return;
    }

    const actionBtn = event.target.closest('[data-modal-action]');
    if (!actionBtn || !activeProduct) return;

    const action = actionBtn.dataset.modalAction;
    if (action === 'dec') {
      currentQty = Math.max(1, currentQty - 1);
      renderModal();
    } else if (action === 'inc') {
      currentQty = Math.min(999, currentQty + 1);
      renderModal();
    } else if (action === 'add') {
      onAddToCart(activeProduct.id, currentQty);
      close();
    }
  });

  contentContainer.addEventListener('change', (event) => {
    if (event.target.id === 'modal-qty-input') {
      const val = parseInt(event.target.value, 10);
      currentQty = Number.isFinite(val) && val > 0 ? Math.min(999, val) : 1;
      renderModal();
    }
  });

  // Backdrop click to close native <dialog>
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      close();
    }
  });

  return { open, close };
}
