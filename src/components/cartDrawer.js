import { STORE_CONFIG } from '../data/storeConfig.js';
import { formatCurrency, escapeAttr } from '../data/products.js';
import { submitSchoolOrder } from '../services/storeApi.js';

export function createCartDrawerController({ cartStore }) {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-backdrop');
  const openBtn = document.getElementById('open-cart-btn');
  const closeBtn = document.getElementById('close-cart-btn');
  const headerCountEl = document.getElementById('header-cart-count');
  const headerSubtotalEl = document.getElementById('header-cart-subtotal');
  const headerMetaEl = document.getElementById('cart-header-meta');
  const deliveryBarEl = document.getElementById('cart-delivery-bar');
  const bodyEl = document.getElementById('cart-body');
  const footerEl = document.getElementById('cart-footer');

  let isOpen = false;
  let isSubmitting = false;
  let submitError = '';
  let submittedOrder = null;
  let districtName = '';
  let contactName = '';
  let contactEmail = '';
  let poNumber = '';

  function open() {
    isOpen = true;
    backdrop.hidden = false;
    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      drawer.classList.add('is-open');
    });
    drawer.setAttribute('aria-hidden', 'false');
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
    closeBtn.focus();
  }

  function close() {
    isOpen = false;
    backdrop.classList.remove('is-open');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
    setTimeout(() => {
      if (!isOpen) backdrop.hidden = true;
    }, 240);
  }

  function renderDeliveryBar(summary) {
    if (submittedOrder) {
      deliveryBarEl.innerHTML = '';
      deliveryBarEl.style.display = 'none';
      return;
    }

    deliveryBarEl.style.display = 'block';

    if (summary.lineCount === 0) {
      deliveryBarEl.innerHTML = `
        <div class="delivery-bar-text">
          <span>Free Elk Grove / NorCal local route delivery on orders ${formatCurrency(STORE_CONFIG.freeDeliveryThreshold)}+</span>
        </div>
      `;
      return;
    }

    if (summary.qualifiesForFreeDelivery) {
      deliveryBarEl.innerHTML = `
        <div class="delivery-bar-text is-qualified">
          <span>✓ Qualifies for FREE Elk Grove &amp; Northern California Route Delivery</span>
        </div>
      `;
      return;
    }

    const pct = Math.min(
      100,
      Math.round((summary.subtotal / STORE_CONFIG.freeDeliveryThreshold) * 100)
    );
    deliveryBarEl.innerHTML = `
      <div class="delivery-bar-text">
        <span>Add <strong>${formatCurrency(summary.amountToFreeDelivery)}</strong> for FREE local delivery</span>
        <span class="tabular-nums">${pct}%</span>
      </div>
      <div class="delivery-progress-track">
        <div class="delivery-progress-fill" style="width: ${pct}%"></div>
      </div>
    `;
  }

  function render(summary) {
    headerCountEl.textContent = String(summary.totalUnits);
    headerSubtotalEl.textContent = formatCurrency(summary.subtotal);
    headerMetaEl.textContent = `${summary.totalUnits} total ${summary.totalUnits === 1 ? 'unit' : 'units'} across ${summary.lineCount} ${summary.lineCount === 1 ? 'SKU' : 'SKUs'}`;

    renderDeliveryBar(summary);

    // Order Confirmation View
    if (submittedOrder) {
      const dbBadge = submittedOrder.savedToDatabase
        ? '<span class="badge badge-green" style="margin-bottom:8px;display:inline-block;">Saved Permanently to Supabase</span>'
        : '<span class="badge badge-slate" style="margin-bottom:8px;display:inline-block;">Local Demo Preview (Paste keys in .env.local to save to DB)</span>';

      bodyEl.innerHTML = `
        <div class="order-confirmation-card">
          <div>${dbBadge}</div>
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#15803d" stroke-width="2.2" aria-hidden="true">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          <h3>Order Request Submitted</h3>
          <p>
            ${
              submittedOrder.savedToDatabase
                ? 'Your school order is saved in Supabase and Elk Grove warehouse inventory has been updated automatically.'
                : 'Preview order generated locally. Add your free Supabase URL & key in .env.local so school orders save permanently.'
            }
          </p>
          <div class="order-ref-box">
            <div><strong>Reference #:</strong> ${escapeAttr(submittedOrder.refId)}</div>
            <div><strong>District / School:</strong> ${escapeAttr(submittedOrder.district)}</div>
            ${submittedOrder.contactName ? `<div><strong>Buyer:</strong> ${escapeAttr(submittedOrder.contactName)}</div>` : ''}
            ${submittedOrder.contactEmail ? `<div><strong>Email:</strong> ${escapeAttr(submittedOrder.contactEmail)}</div>` : ''}
            <div><strong>PO Number:</strong> ${escapeAttr(submittedOrder.po)}</div>
            <div><strong>Items Ordered:</strong> ${submittedOrder.totalUnits} units (${submittedOrder.lineCount} SKUs)</div>
            <div><strong>Estimated Total:</strong> ${formatCurrency(submittedOrder.estimatedTotal)}</div>
          </div>
          <button type="button" class="btn btn-navy" data-cart-action="start-new">
            Start New Order
          </button>
        </div>
      `;
      footerEl.innerHTML = '';
      footerEl.style.display = 'none';
      return;
    }

    // Empty Cart View
    if (summary.lineCount === 0) {
      bodyEl.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          </div>
          <h3>Your order cart is empty</h3>
          <p>Add cases of school-compliant fruit concentrates, commercial slushie machines, or cafeteria supplies to calculate bulk pricing.</p>
          <button type="button" class="btn btn-primary" data-cart-action="continue-shopping">
            Browse Catalog
          </button>
        </div>
      `;
      footerEl.innerHTML = '';
      footerEl.style.display = 'none';
      return;
    }

    // Populated Cart Lines
    bodyEl.innerHTML = `
      <div class="cart-items-list">
        ${summary.lines
          .map(({ product, quantity, tier, unitPrice, lineTotal }) => {
            const hasDiscount = tier.discountPct > 0;
            const safeName = escapeAttr(product.name);
            return `
              <div class="cart-item" data-cart-product-id="${product.id}">
                <div class="cart-item-thumb">
                  <img src="${product.image}" alt="${safeName}" />
                </div>

                <div>
                  <div class="cart-item-top">
                    <h3 class="cart-item-name">${product.name}</h3>
                    <button
                      type="button"
                      class="cart-remove-btn"
                      data-cart-action="remove"
                      aria-label="Remove ${safeName}"
                      title="Remove item"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        <path d="M10 11v6" />
                        <path d="M14 11v6" />
                      </svg>
                    </button>
                  </div>

                  <div class="cart-item-meta">
                    <span>SKU: ${product.sku}</span>
                    <span>•</span>
                    <span>${product.unitLabel}</span>
                    ${
                      hasDiscount
                        ? `<span class="cart-discount-pill">Save ${tier.discountPct}%</span>`
                        : ''
                    }
                  </div>

                  <div class="cart-item-bottom">
                    <div class="qty-stepper" aria-label="Adjust quantity">
                      <button type="button" data-cart-action="dec" aria-label="Decrease quantity">−</button>
                      <input
                        type="number"
                        min="1"
                        max="999"
                        value="${quantity}"
                        class="cart-qty-input"
                        aria-label="Quantity for ${safeName}"
                      />
                      <button type="button" data-cart-action="inc" aria-label="Increase quantity">+</button>
                    </div>

                    <div class="cart-item-prices">
                      <span class="cart-line-total">${formatCurrency(lineTotal)}</span>
                      <span class="cart-unit-price">
                        ${
                          hasDiscount
                            ? `<span class="cart-unit-strike">${formatCurrency(product.basePrice)}</span>`
                            : ''
                        }
                        ${formatCurrency(unitPrice)} / ${product.unitLabel.toLowerCase()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;

    footerEl.style.display = 'block';
    footerEl.innerHTML = `
      ${submitError ? `<div class="cart-error-banner" role="alert">${escapeAttr(submitError)}</div>` : ''}

      <div class="po-fields-stack">
        <div class="po-fields">
          <input
            type="text"
            id="cart-district-input"
            class="po-input"
            placeholder="School / District Name"
            value="${escapeAttr(districtName)}"
            aria-label="School or District Name"
          />
          <input
            type="text"
            id="cart-po-input"
            class="po-input"
            placeholder="PO # (Optional)"
            value="${escapeAttr(poNumber)}"
            aria-label="Purchase Order Number"
          />
        </div>
        <div class="po-fields">
          <input
            type="text"
            id="cart-contact-name-input"
            class="po-input"
            placeholder="Buyer Name (Optional)"
            value="${escapeAttr(contactName)}"
            aria-label="Buyer Name"
          />
          <input
            type="email"
            id="cart-contact-email-input"
            class="po-input"
            placeholder="District Email (Optional)"
            value="${escapeAttr(contactEmail)}"
            aria-label="District Email"
          />
        </div>
      </div>

      <div class="cart-summary-rows">
        <div class="summary-row">
          <span>Order Subtotal</span>
          <strong>${formatCurrency(summary.subtotal)}</strong>
        </div>
        ${
          summary.bulkSavings > 0
            ? `
          <div class="summary-row savings">
            <span>Bulk Volume Savings</span>
            <span>−${formatCurrency(summary.bulkSavings)}</span>
          </div>
        `
            : ''
        }
        <div class="summary-row">
          <span>Est. Elk Grove / NorCal Delivery</span>
          <span>${summary.deliveryFee === 0 ? '<strong style="color:#15803d;">FREE</strong>' : formatCurrency(summary.deliveryFee)}</span>
        </div>
        <div class="summary-row total">
          <span>Estimated Total</span>
          <span>${formatCurrency(summary.estimatedTotal)}</span>
        </div>
      </div>

      <div class="cart-footer-actions">
        <button type="button" class="btn btn-primary btn-lg" data-cart-action="submit-order" ${isSubmitting ? 'disabled' : ''}>
          ${isSubmitting ? 'Saving Order…' : 'Submit District Order / PO Request'}
        </button>
        <button type="button" class="cart-clear-link" data-cart-action="clear-cart" ${isSubmitting ? 'disabled' : ''}>
          Clear Order Cart
        </button>
      </div>
    `;
  }

  // Event bindings
  openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen) {
      close();
    }
  });

  bodyEl.addEventListener('click', (event) => {
    const actionBtn = event.target.closest('[data-cart-action]');
    if (!actionBtn) return;

    const action = actionBtn.dataset.cartAction;
    if (action === 'continue-shopping') {
      close();
      return;
    }
    if (action === 'start-new') {
      submittedOrder = null;
      render(cartStore.getSummary());
      close();
      return;
    }

    const itemRow = actionBtn.closest('.cart-item');
    if (!itemRow) return;
    const productId = itemRow.dataset.cartProductId;
    const qtyInput = itemRow.querySelector('.cart-qty-input');
    const currentQty = Math.max(1, parseInt(qtyInput.value, 10) || 1);

    if (action === 'dec') {
      cartStore.updateQuantity(productId, currentQty - 1);
    } else if (action === 'inc') {
      cartStore.updateQuantity(productId, currentQty + 1);
    } else if (action === 'remove') {
      cartStore.removeItem(productId);
    }
  });

  bodyEl.addEventListener('change', (event) => {
    if (!event.target.classList.contains('cart-qty-input')) return;
    const itemRow = event.target.closest('.cart-item');
    if (!itemRow) return;
    const val = parseInt(event.target.value, 10);
    cartStore.updateQuantity(itemRow.dataset.cartProductId, Number.isFinite(val) ? val : 1);
  });

  footerEl.addEventListener('input', (event) => {
    if (event.target.id === 'cart-district-input') {
      districtName = event.target.value;
    } else if (event.target.id === 'cart-po-input') {
      poNumber = event.target.value;
    } else if (event.target.id === 'cart-contact-name-input') {
      contactName = event.target.value;
    } else if (event.target.id === 'cart-contact-email-input') {
      contactEmail = event.target.value;
    }
  });

  footerEl.addEventListener('click', async (event) => {
    const actionBtn = event.target.closest('[data-cart-action]');
    if (!actionBtn) return;
    const action = actionBtn.dataset.cartAction;

    if (action === 'clear-cart') {
      submitError = '';
      cartStore.clearCart();
    } else if (action === 'submit-order') {
      const summary = cartStore.getSummary();
      if (summary.lineCount === 0 || isSubmitting) return;

      isSubmitting = true;
      submitError = '';
      render(summary);

      try {
        const result = await submitSchoolOrder({
          schoolOrDistrict: districtName,
          contactName,
          contactEmail,
          poNumber,
          cartSummary: summary,
        });

        submittedOrder = result;
        districtName = '';
        contactName = '';
        contactEmail = '';
        poNumber = '';
        isSubmitting = false;
        cartStore.clearCart();
      } catch (err) {
        isSubmitting = false;
        submitError = err?.message || 'Unable to submit order. Please try again.';
        render(cartStore.getSummary());
      }
    }
  });

  cartStore.subscribe((summary) => {
    if (summary.lineCount > 0 && submittedOrder) {
      submittedOrder = null;
    }
    render(summary);
  });

  return { open, close };
}
