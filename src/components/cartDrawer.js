import { STORE_CONFIG } from '../data/storeConfig.js';
import { formatCurrency, escapeAttr } from '../data/products.js';
import {
  submitPurchaseOrderOrder,
  startStripeCheckout,
  completeDemoStripePayment,
} from '../services/storeApi.js';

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
  let stripeDemoNotice = '';
  let submittedOrder = null;

  // Checkout / Destination state
  let paymentMethod = 'stripe_card'; // 'stripe_card' | 'purchase_order'
  let districtName = '';
  let deliveryAddress = '';
  let deliveryCity = '';
  let deliveryZip = '';
  let deliveryZone = STORE_CONFIG.deliveryZones[0];
  let contactName = '';
  let contactEmail = '';
  let contactPhone = '';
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

  function showConfirmedOrder(confirmation) {
    submittedOrder = confirmation;
    submitError = '';
    stripeDemoNotice = '';
    isSubmitting = false;
    render(cartStore.getSummary());
    open();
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
      const isPaidStripe = submittedOrder.paymentStatus === 'paid';
      const statusBadge = isPaidStripe
        ? '<span class="badge badge-green">Paid • Stripe</span>'
        : '<span class="badge badge-blue">Net 30 District PO</span>';
      const storageBadge = submittedOrder.savedToDatabase
        ? '<span class="badge badge-green">Saved to Supabase</span>'
        : '<span class="badge badge-slate">Synced to Local Demo Ops Portal</span>';

      const fullDest = [
        submittedOrder.deliveryAddress,
        submittedOrder.deliveryCity,
        submittedOrder.deliveryZip,
      ]
        .filter(Boolean)
        .join(', ');

      bodyEl.innerHTML = `
        <div class="order-confirmation-card">
          <div class="confirm-badges">
            ${statusBadge}
            ${storageBadge}
          </div>
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#15803d" stroke-width="2.2" aria-hidden="true">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          <h3>${isPaidStripe ? 'Payment Confirmed & Order Dispatched' : 'District Order Submitted'}</h3>
          <p>
            ${
              submittedOrder.savedToDatabase
                ? 'Your order has been permanently saved to Supabase and Elk Grove warehouse inventory has been updated.'
                : 'Your order is recorded and warehouse stock has been updated. You can track delivery status in the Operations Portal.'
            }
          </p>
          <div class="order-ref-box">
            <div><strong>Order Ref #:</strong> ${escapeAttr(submittedOrder.refId)}</div>
            <div><strong>School / District:</strong> ${escapeAttr(submittedOrder.district)}</div>
            ${fullDest ? `<div><strong>Deliver To:</strong> ${escapeAttr(fullDest)}${submittedOrder.deliveryZone ? ` (${escapeAttr(submittedOrder.deliveryZone)})` : ''}</div>` : ''}
            ${submittedOrder.contactName ? `<div><strong>Buyer:</strong> ${escapeAttr(submittedOrder.contactName)}</div>` : ''}
            ${submittedOrder.contactEmail ? `<div><strong>Email:</strong> ${escapeAttr(submittedOrder.contactEmail)}</div>` : ''}
            <div><strong>Payment / PO:</strong> ${escapeAttr(submittedOrder.po || (isPaidStripe ? 'Paid via Stripe' : 'Pending PO'))}</div>
            <div><strong>Items Ordered:</strong> ${submittedOrder.totalUnits} units (${submittedOrder.lineCount} SKUs)</div>
            <div><strong>Order Total:</strong> ${formatCurrency(submittedOrder.estimatedTotal)}</div>
          </div>
          <div class="confirm-actions">
            <a href="/admin.html" class="btn btn-primary">
              Track in Operations Portal →
            </a>
            <button type="button" class="btn btn-secondary" data-cart-action="start-new">
              Start New Order
            </button>
          </div>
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

    const zoneOptionsHtml = STORE_CONFIG.deliveryZones
      .map(
        (z) =>
          `<option value="${escapeAttr(z)}" ${deliveryZone === z ? 'selected' : ''}>${escapeAttr(z)}</option>`
      )
      .join('');

    // Populated Cart Lines + Scrollable Destination & Payment Form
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

      <!-- Delivery Destination & Payment Selection inside Scrollable Body -->
      <div class="cart-checkout-section">
        <div class="checkout-section-title">1. Payment Method</div>
        <div class="payment-toggle-group" role="radiogroup" aria-label="Payment Method">
          <button
            type="button"
            class="payment-toggle-btn ${paymentMethod === 'stripe_card' ? 'is-active' : ''}"
            data-cart-payment="stripe_card"
            aria-pressed="${paymentMethod === 'stripe_card'}"
          >
            <span class="pay-title">Pay by Card / ACH</span>
            <span class="pay-sub">Instant Stripe Checkout</span>
          </button>
          <button
            type="button"
            class="payment-toggle-btn ${paymentMethod === 'purchase_order' ? 'is-active' : ''}"
            data-cart-payment="purchase_order"
            aria-pressed="${paymentMethod === 'purchase_order'}"
          >
            <span class="pay-title">District PO (Net 30)</span>
            <span class="pay-sub">Invoice school district</span>
          </button>
        </div>

        <div class="checkout-section-title" style="margin-top: 14px;">2. School / Delivery Destination</div>
        <div class="po-fields-stack">
          <input
            type="text"
            id="cart-district-input"
            class="po-input"
            placeholder="School / District Name *"
            value="${escapeAttr(districtName)}"
            aria-label="School or District Name"
            required
          />
          <input
            type="text"
            id="cart-address-input"
            class="po-input"
            placeholder="Delivery Street Address (e.g., 6400 Whitelock Pkwy)"
            value="${escapeAttr(deliveryAddress)}"
            aria-label="Delivery Street Address"
          />
          <div class="po-fields-3">
            <input
              type="text"
              id="cart-city-input"
              class="po-input"
              placeholder="City (e.g., Elk Grove)"
              value="${escapeAttr(deliveryCity)}"
              aria-label="Delivery City"
            />
            <input
              type="text"
              id="cart-zip-input"
              class="po-input"
              placeholder="ZIP"
              value="${escapeAttr(deliveryZip)}"
              aria-label="Delivery ZIP Code"
            />
            <select id="cart-zone-select" class="po-input" aria-label="Delivery Zone">
              ${zoneOptionsHtml}
            </select>
          </div>
          <div class="po-fields">
            <input
              type="text"
              id="cart-contact-name-input"
              class="po-input"
              placeholder="Buyer Name"
              value="${escapeAttr(contactName)}"
              aria-label="Buyer Name"
            />
            <input
              type="email"
              id="cart-contact-email-input"
              class="po-input"
              placeholder="District Email"
              value="${escapeAttr(contactEmail)}"
              aria-label="District Email"
            />
          </div>
          <div class="po-fields">
            <input
              type="tel"
              id="cart-contact-phone-input"
              class="po-input"
              placeholder="Phone (Optional)"
              value="${escapeAttr(contactPhone)}"
              aria-label="Buyer Phone Number"
            />
            <input
              type="text"
              id="cart-po-input"
              class="po-input ${paymentMethod === 'purchase_order' ? 'is-highlighted' : ''}"
              placeholder="${paymentMethod === 'purchase_order' ? 'District PO # (Recommended)' : 'Ref / PO # (Optional)'}"
              value="${escapeAttr(poNumber)}"
              aria-label="Purchase Order Number"
            />
          </div>
        </div>
      </div>
    `;

    footerEl.style.display = 'block';
    const primaryCtaLabel = isSubmitting
      ? paymentMethod === 'stripe_card'
        ? 'Connecting to Stripe…'
        : 'Saving Order…'
      : paymentMethod === 'stripe_card'
        ? `Pay Now with Stripe (${formatCurrency(summary.estimatedTotal)})`
        : 'Submit District PO Order';

    footerEl.innerHTML = `
      ${submitError ? `<div class="cart-error-banner" role="alert">${escapeAttr(submitError)}</div>` : ''}
      ${
        stripeDemoNotice
          ? `
        <div class="stripe-demo-box" role="status">
          <div class="stripe-demo-title">Stripe Keys Not Pasted Yet</div>
          <p>${escapeAttr(stripeDemoNotice)}</p>
          <button
            type="button"
            class="btn btn-navy"
            style="width:100%; margin-top:8px;"
            data-cart-action="simulate-stripe-paid"
            ${isSubmitting ? 'disabled' : ''}
          >
            Simulate Paid Stripe Test Order (${formatCurrency(summary.estimatedTotal)})
          </button>
        </div>
      `
          : ''
      }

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
          ${primaryCtaLabel}
        </button>
        <button type="button" class="cart-clear-link" data-cart-action="clear-cart" ${isSubmitting ? 'disabled' : ''}>
          Clear Order Cart
        </button>
      </div>
    `;
  }

  function getOrderPayload(summary) {
    return {
      schoolOrDistrict: districtName,
      deliveryAddress,
      deliveryCity,
      deliveryZip,
      deliveryZone,
      contactName,
      contactEmail,
      contactPhone,
      poNumber,
      cartSummary: summary,
    };
  }

  function resetFormFields() {
    districtName = '';
    deliveryAddress = '';
    deliveryCity = '';
    deliveryZip = '';
    deliveryZone = STORE_CONFIG.deliveryZones[0];
    contactName = '';
    contactEmail = '';
    contactPhone = '';
    poNumber = '';
    stripeDemoNotice = '';
    submitError = '';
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

  bodyEl.addEventListener('input', (event) => {
    const id = event.target.id;
    if (id === 'cart-district-input') districtName = event.target.value;
    else if (id === 'cart-address-input') deliveryAddress = event.target.value;
    else if (id === 'cart-city-input') deliveryCity = event.target.value;
    else if (id === 'cart-zip-input') deliveryZip = event.target.value;
    else if (id === 'cart-contact-name-input') contactName = event.target.value;
    else if (id === 'cart-contact-email-input') contactEmail = event.target.value;
    else if (id === 'cart-contact-phone-input') contactPhone = event.target.value;
    else if (id === 'cart-po-input') poNumber = event.target.value;
  });

  bodyEl.addEventListener('change', (event) => {
    if (event.target.id === 'cart-zone-select') {
      deliveryZone = event.target.value;
      return;
    }

    if (!event.target.classList.contains('cart-qty-input')) return;
    const itemRow = event.target.closest('.cart-item');
    if (!itemRow) return;
    const val = parseInt(event.target.value, 10);
    cartStore.updateQuantity(itemRow.dataset.cartProductId, Number.isFinite(val) ? val : 1);
  });

  bodyEl.addEventListener('click', (event) => {
    const payBtn = event.target.closest('[data-cart-payment]');
    if (payBtn) {
      paymentMethod = payBtn.dataset.cartPayment;
      stripeDemoNotice = '';
      submitError = '';
      render(cartStore.getSummary());
      return;
    }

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

  footerEl.addEventListener('click', async (event) => {
    const actionBtn = event.target.closest('[data-cart-action]');
    if (!actionBtn) return;
    const action = actionBtn.dataset.cartAction;

    if (action === 'clear-cart') {
      submitError = '';
      stripeDemoNotice = '';
      cartStore.clearCart();
      return;
    }

    const summary = cartStore.getSummary();
    if (summary.lineCount === 0 || isSubmitting) return;

    if (action === 'simulate-stripe-paid') {
      if (!districtName.trim()) {
        submitError = 'Please enter your School or District Name above before completing payment.';
        render(summary);
        return;
      }
      isSubmitting = true;
      submitError = '';
      render(summary);
      try {
        const result = await completeDemoStripePayment(getOrderPayload(summary));
        submittedOrder = result;
        resetFormFields();
        isSubmitting = false;
        cartStore.clearCart();
      } catch (err) {
        isSubmitting = false;
        submitError = err?.message || 'Unable to simulate Stripe payment.';
        render(cartStore.getSummary());
      }
      return;
    }

    if (action === 'submit-order') {
      if (!districtName.trim()) {
        submitError = 'Please enter your School or District Name so we know where to deliver.';
        render(summary);
        document.getElementById('cart-district-input')?.focus();
        return;
      }

      isSubmitting = true;
      submitError = '';
      stripeDemoNotice = '';
      render(summary);

      try {
        if (paymentMethod === 'stripe_card') {
          const checkoutRes = await startStripeCheckout(getOrderPayload(summary));
          if (checkoutRes.mode === 'stripe' && checkoutRes.url) {
            window.location.assign(checkoutRes.url);
            return;
          }

          // Graceful local fallback notice when STRIPE_SECRET_KEY is not configured yet
          isSubmitting = false;
          stripeDemoNotice =
            'Paste STRIPE_SECRET_KEY in .env.local (and Vercel) to open live Stripe Checkout. You can simulate a paid card order below to test inventory deduction & tracking right now.';
          render(cartStore.getSummary());
          return;
        }

        // District PO (Net 30) path
        const result = await submitPurchaseOrderOrder(getOrderPayload(summary));
        submittedOrder = result;
        resetFormFields();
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

  return { open, close, showConfirmedOrder };
}
