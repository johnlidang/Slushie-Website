import { STORE_CONFIG } from './data/storeConfig.js';
import {
  getProducts,
  formatCurrency,
  escapeAttr,
} from './data/products.js';
import {
  fetchCatalogProducts,
  getStaffSession,
  signInStaff,
  signOutStaff,
  fetchAdminOrders,
  fetchInventoryMovements,
  adjustInventory,
  updateOrderDispatch,
  createCatalogProduct,
  resetLocalDemoData,
} from './services/storeApi.js';

const modePillEl = document.getElementById('admin-mode-pill');
const resetDemoBtn = document.getElementById('admin-reset-demo-btn');
const signOutBtn = document.getElementById('admin-signout-btn');
const authGateEl = document.getElementById('admin-auth-gate');
const dashboardEl = document.getElementById('admin-dashboard');
const loginFormEl = document.getElementById('admin-login-form');
const loginErrorEl = document.getElementById('admin-login-error');

const kpiRevenueEl = document.getElementById('kpi-revenue');
const kpiRevenueSubEl = document.getElementById('kpi-revenue-sub');
const kpiActiveDeliveriesEl = document.getElementById('kpi-active-deliveries');
const kpiDeliveriesSubEl = document.getElementById('kpi-deliveries-sub');
const kpiLowStockCardEl = document.getElementById('kpi-low-stock-card');
const kpiLowStockEl = document.getElementById('kpi-low-stock');
const kpiLowStockSubEl = document.getElementById('kpi-low-stock-sub');
const kpiTotalUnitsEl = document.getElementById('kpi-total-units');

const tabCountOrdersEl = document.getElementById('tab-count-orders');
const tabCountInventoryEl = document.getElementById('tab-count-inventory');
const tabCountMovementsEl = document.getElementById('tab-count-movements');

const orderStatusChipsEl = document.getElementById('order-status-chips');
const orderZoneFilterEl = document.getElementById('order-zone-filter');
const orderPaymentFilterEl = document.getElementById('order-payment-filter');
const orderSearchInputEl = document.getElementById('order-search-input');
const ordersListEl = document.getElementById('orders-list');

const invCategoryFilterEl = document.getElementById('inv-category-filter');
const invLowStockOnlyEl = document.getElementById('inv-low-stock-only');
const invSearchInputEl = document.getElementById('inv-search-input');
const inventoryTableBodyEl = document.getElementById('inventory-table-body');

const movReasonFilterEl = document.getElementById('mov-reason-filter');
const movSearchInputEl = document.getElementById('mov-search-input');
const movementsTableBodyEl = document.getElementById('movements-table-body');

const adjustModal = document.getElementById('adjust-stock-modal');
const adjustForm = document.getElementById('adjust-stock-form');
const adjustErrorEl = document.getElementById('adjust-error');
const addProductModal = document.getElementById('add-product-modal');
const addProductForm = document.getElementById('add-product-form');
const addProductErrorEl = document.getElementById('add-product-error');
const toastContainer = document.getElementById('toast-container');

const state = {
  mode: 'demo',
  activeTab: 'orders',
  orders: [],
  movements: [],
  orderStatusFilter: 'all',
  orderZoneFilter: 'all',
  orderPaymentFilter: 'all',
  orderSearch: '',
  invCategory: 'all',
  invLowStockOnly: false,
  invSearch: '',
  movReason: 'all',
  movSearch: '',
};

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 3600);
}

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso));
}

function getFulfillmentBadge(statusId) {
  const found =
    STORE_CONFIG.fulfillmentStatuses.find((s) => s.id === statusId) ||
    STORE_CONFIG.fulfillmentStatuses[0];
  return `<span class="badge badge-${found.tone}">${found.label}</span>`;
}

function getPaymentBadge(order) {
  if (order.paymentStatus === 'paid') {
    return `<span class="badge badge-green">Paid • Stripe</span>`;
  }
  if (order.paymentStatus === 'refunded') {
    return `<span class="badge badge-red">Refunded</span>`;
  }
  return `<span class="badge badge-blue">Net 30 PO${order.poNumber ? ` (${escapeAttr(order.poNumber)})` : ''}</span>`;
}

function populateZoneDropdown() {
  orderZoneFilterEl.innerHTML = [
    '<option value="all">All Delivery Zones</option>',
    ...STORE_CONFIG.deliveryZones.map(
      (z) => `<option value="${escapeAttr(z)}">${escapeAttr(z)}</option>`
    ),
  ].join('');
}

function renderKpis() {
  const products = getProducts();
  const activeOrders = state.orders.filter((o) => o.fulfillmentStatus !== 'cancelled');
  const totalRevenue = activeOrders.reduce((sum, o) => sum + o.estimatedTotal, 0);
  const paidRevenue = activeOrders
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.estimatedTotal, 0);
  const openPoRevenue = Math.max(0, totalRevenue - paidRevenue);

  const activeDeliveries = state.orders.filter((o) =>
    ['received', 'packed', 'out_for_delivery'].includes(o.fulfillmentStatus)
  ).length;
  const outNowCount = state.orders.filter(
    (o) => o.fulfillmentStatus === 'out_for_delivery'
  ).length;

  const lowStockItems = products.filter(
    (p) => p.stockQuantity <= (p.reorderPoint ?? 10)
  );
  const totalUnitsOnHand = products.reduce((sum, p) => sum + p.stockQuantity, 0);

  kpiRevenueEl.textContent = formatCurrency(totalRevenue);
  kpiRevenueSubEl.textContent = `${formatCurrency(paidRevenue)} Paid • ${formatCurrency(openPoRevenue)} Net 30 PO`;

  kpiActiveDeliveriesEl.textContent = String(activeDeliveries);
  kpiDeliveriesSubEl.textContent = `${outNowCount} out for delivery right now`;

  kpiLowStockEl.textContent = String(lowStockItems.length);
  kpiLowStockCardEl.classList.toggle('has-alert', lowStockItems.length > 0);
  kpiLowStockSubEl.textContent =
    lowStockItems.length > 0
      ? `${lowStockItems.map((p) => p.sku).slice(0, 2).join(', ')}${lowStockItems.length > 2 ? '…' : ''} need restock`
      : 'All SKUs above reorder threshold';

  kpiTotalUnitsEl.textContent = totalUnitsOnHand.toLocaleString('en-US');

  tabCountOrdersEl.textContent = String(state.orders.length);
  tabCountInventoryEl.textContent = String(products.length);
  tabCountMovementsEl.textContent = String(state.movements.length);
}

function renderOrderStatusChips() {
  const counts = { all: state.orders.length };
  for (const s of STORE_CONFIG.fulfillmentStatuses) {
    counts[s.id] = state.orders.filter((o) => o.fulfillmentStatus === s.id).length;
  }

  const chips = [
    { id: 'all', label: 'All' },
    ...STORE_CONFIG.fulfillmentStatuses,
  ];

  orderStatusChipsEl.innerHTML = chips
    .map(
      (c) => `
      <button
        type="button"
        class="status-chip ${state.orderStatusFilter === c.id ? 'is-active' : ''}"
        data-order-status-chip="${c.id}"
      >
        ${c.label} (${counts[c.id] || 0})
      </button>
    `
    )
    .join('');
}

function renderOrders() {
  renderOrderStatusChips();

  const query = state.orderSearch.trim().toLowerCase();
  const filtered = state.orders.filter((ord) => {
    if (state.orderStatusFilter !== 'all' && ord.fulfillmentStatus !== state.orderStatusFilter) {
      return false;
    }
    if (state.orderZoneFilter !== 'all' && ord.deliveryZone !== state.orderZoneFilter) {
      return false;
    }
    if (state.orderPaymentFilter === 'paid' && ord.paymentStatus !== 'paid') {
      return false;
    }
    if (state.orderPaymentFilter === 'unpaid_po' && ord.paymentStatus !== 'unpaid_po') {
      return false;
    }
    if (query) {
      const haystack = [
        ord.orderRef,
        ord.schoolOrDistrict,
        ord.deliveryAddress,
        ord.deliveryCity,
        ord.deliveryZip,
        ord.poNumber,
        ord.contactName,
        ord.assignedDriver,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    ordersListEl.innerHTML = `
      <div class="empty-panel">
        No school orders match your current filters. Try switching status or clearing the search box.
      </div>
    `;
    return;
  }

  ordersListEl.innerHTML = filtered
    .map((ord) => {
      const addressParts = [ord.deliveryAddress, ord.deliveryCity, ord.deliveryZip]
        .filter(Boolean)
        .join(', ');

      const statusOptions = STORE_CONFIG.fulfillmentStatuses
        .map(
          (s) =>
            `<option value="${s.id}" ${ord.fulfillmentStatus === s.id ? 'selected' : ''}>${s.label}</option>`
        )
        .join('');

      const paymentOptions = [
        { id: 'unpaid_po', label: 'Unpaid (Net 30 PO)' },
        { id: 'paid', label: 'Paid' },
        { id: 'pending_stripe', label: 'Pending Stripe' },
        { id: 'refunded', label: 'Refunded' },
      ]
        .map(
          (p) =>
            `<option value="${p.id}" ${ord.paymentStatus === p.id ? 'selected' : ''}>${p.label}</option>`
        )
        .join('');

      const driverOptions = [
        '<option value="">Unassigned Route</option>',
        ...STORE_CONFIG.defaultDrivers.map(
          (d) =>
            `<option value="${escapeAttr(d)}" ${ord.assignedDriver === d ? 'selected' : ''}>${escapeAttr(d)}</option>`
        ),
      ].join('');

      const itemsRows = (ord.items || [])
        .map(
          (item) => `
          <tr>
            <td><strong>${escapeAttr(item.sku)}</strong></td>
            <td>${escapeAttr(item.productName)}</td>
            <td>${item.quantity} ${escapeAttr(item.unitLabel)}${item.quantity > 1 ? 's' : ''}</td>
            <td>${formatCurrency(item.effectiveUnitPrice)}</td>
            <td><strong>${formatCurrency(item.lineTotal)}</strong></td>
          </tr>
        `
        )
        .join('');

      return `
        <article class="order-card" data-order-id="${escapeAttr(ord.id)}">
          <div class="order-card-head">
            <div class="order-ref-group">
              <span class="order-ref-code">${escapeAttr(ord.orderRef)}</span>
              ${getFulfillmentBadge(ord.fulfillmentStatus)}
              ${getPaymentBadge(ord)}
              <span class="order-date">${formatDateTime(ord.createdAt)}</span>
            </div>

            <div class="order-head-right">
              <span class="order-total-pill">${formatCurrency(ord.estimatedTotal)}</span>
            </div>
          </div>

          <div class="order-card-body">
            <div class="destination-box">
              <div class="box-kicker">Where This Order Goes</div>
              <h3 class="dest-school">${escapeAttr(ord.schoolOrDistrict)}</h3>
              <div class="dest-lines">
                <div><strong>Address:</strong> ${addressParts ? escapeAttr(addressParts) : 'Address not specified'}</div>
                <div><strong>Route Zone:</strong> ${escapeAttr(ord.deliveryZone || 'Northern California')}</div>
                <div><strong>Contact:</strong> ${escapeAttr(ord.contactName || 'School Buyer')}${ord.contactEmail ? ` • ${escapeAttr(ord.contactEmail)}` : ''}${ord.contactPhone ? ` • ${escapeAttr(ord.contactPhone)}` : ''}</div>
                ${ord.deliveredAt ? `<div style="color:#15803d;"><strong>Delivered:</strong> ${formatDateTime(ord.deliveredAt)}</div>` : ''}
              </div>
            </div>

            <div>
              <table class="order-items-table">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Unit</th>
                    <th>Line Total</th>
                  </tr>
                </thead>
                <tbody>${itemsRows}</tbody>
              </table>
            </div>
          </div>

          <div class="dispatch-bar">
            <label class="dispatch-field">
              <span>Fulfillment Status</span>
              <select class="admin-select dispatch-status-select">${statusOptions}</select>
            </label>

            <label class="dispatch-field">
              <span>Payment Status</span>
              <select class="admin-select dispatch-payment-select">${paymentOptions}</select>
            </label>

            <label class="dispatch-field">
              <span>Driver / Route</span>
              <select class="admin-select dispatch-driver-select">${driverOptions}</select>
            </label>

            <label class="dispatch-field">
              <span>Delivery / Loading Dock Note</span>
              <input
                type="text"
                class="admin-input dispatch-note-input"
                placeholder="e.g., Loading dock B before 10am"
                value="${escapeAttr(ord.trackingNote || '')}"
              />
            </label>

            <button type="button" class="btn btn-primary btn-sm" data-save-dispatch>
              Save Dispatch Update
            </button>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderInventory() {
  const products = getProducts();
  const query = state.invSearch.trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (state.invCategory !== 'all' && p.category !== state.invCategory) return false;
    if (state.invLowStockOnly && p.stockQuantity > (p.reorderPoint ?? 10)) return false;
    if (query) {
      const text = `${p.name} ${p.sku} ${p.category}`.toLowerCase();
      if (!text.includes(query)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    inventoryTableBodyEl.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; padding: 32px; color: var(--text-muted);">
          No inventory items match your filters.
        </td>
      </tr>
    `;
    return;
  }

  const categoryLabels = {
    concentrates: 'Concentrates & Syrups',
    machines: 'Commercial Machines',
    supplies: 'Cups, Straws & Parts',
  };

  inventoryTableBodyEl.innerHTML = filtered
    .map((p) => {
      const reorderPt = p.reorderPoint ?? 10;
      const healthBadge =
        p.stockQuantity <= 0
          ? '<span class="badge badge-red">Out of Stock</span>'
          : p.stockQuantity <= reorderPt
            ? '<span class="badge badge-amber">Low Stock</span>'
            : '<span class="badge badge-green">Healthy</span>';

      return `
        <tr data-inv-product-id="${escapeAttr(p.id)}">
          <td>
            <div class="inv-prod-cell">
              <img src="${escapeAttr(p.image)}" alt="${escapeAttr(p.name)}" class="inv-thumb" />
              <div>
                <div class="inv-prod-name">${escapeAttr(p.name)}</div>
                <div class="inv-prod-sku">${escapeAttr(p.sku)}</div>
              </div>
            </div>
          </td>
          <td>${categoryLabels[p.category] || escapeAttr(p.category)}</td>
          <td>
            <span class="stock-number">${p.stockQuantity}</span>
            <span style="color:var(--text-muted); font-size:0.78rem;"> ${escapeAttr(p.stockQuantity === 1 ? p.unitLabel : p.unitPlural)}</span>
          </td>
          <td>${reorderPt}</td>
          <td>${healthBadge}</td>
          <td><strong>${formatCurrency(p.basePrice)}</strong></td>
          <td>
            <div class="inv-actions-row">
              <button type="button" class="btn btn-secondary btn-xs" data-quick-restock="10">+10</button>
              <button type="button" class="btn btn-secondary btn-xs" data-quick-restock="25">+25</button>
              <button type="button" class="btn btn-navy btn-xs" data-open-adjust>Adjust…</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

function renderMovements() {
  const query = state.movSearch.trim().toLowerCase();
  const reasonMeta = {
    order_placed: { label: 'Order Placed', badge: 'badge-blue' },
    warehouse_restock: { label: 'Warehouse Restock', badge: 'badge-green' },
    manual_adjustment: { label: 'Audit Adjustment', badge: 'badge-amber' },
    order_cancelled: { label: 'Order Cancelled', badge: 'badge-indigo' },
    damaged_shrinkage: { label: 'Damaged / Shrinkage', badge: 'badge-red' },
  };

  const filtered = state.movements.filter((m) => {
    if (state.movReason !== 'all' && m.reason !== state.movReason) return false;
    if (query) {
      const hay = [m.productName, m.sku, m.reference, m.destination, m.notes]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    movementsTableBodyEl.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; padding: 32px; color: var(--text-muted);">
          No stock movements recorded for the selected filters.
        </td>
      </tr>
    `;
    return;
  }

  movementsTableBodyEl.innerHTML = filtered
    .map((m) => {
      const meta = reasonMeta[m.reason] || { label: m.reason, badge: 'badge-slate' };
      const deltaText = m.delta > 0 ? `+${m.delta}` : String(m.delta);
      const deltaClass = m.delta > 0 ? 'delta-pos' : 'delta-neg';

      return `
        <tr>
          <td>${formatDateTime(m.createdAt)}</td>
          <td>
            <div class="inv-prod-name">${escapeAttr(m.productName)}</div>
            <div class="inv-prod-sku">${escapeAttr(m.sku)}</div>
          </td>
          <td class="${deltaClass}">${deltaText}</td>
          <td><strong>${m.quantityAfter}</strong></td>
          <td><span class="badge ${meta.badge}">${meta.label}</span></td>
          <td><strong>${escapeAttr(m.reference || '—')}</strong></td>
          <td>
            <div>${escapeAttr(m.destination || 'Elk Grove Warehouse')}</div>
            ${m.notes ? `<div class="inv-prod-sku">${escapeAttr(m.notes)}</div>` : ''}
          </td>
        </tr>
      `;
    })
    .join('');
}

function renderAll() {
  renderKpis();
  renderOrders();
  renderInventory();
  renderMovements();
}

async function refreshAllData() {
  await fetchCatalogProducts();
  const [orders, movements] = await Promise.all([
    fetchAdminOrders(),
    fetchInventoryMovements(),
  ]);
  state.orders = orders;
  state.movements = movements;
  renderAll();
}

function switchTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
    const active = btn.dataset.adminTab === tabId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  document.getElementById('panel-orders').hidden = tabId !== 'orders';
  document.getElementById('panel-inventory').hidden = tabId !== 'inventory';
  document.getElementById('panel-movements').hidden = tabId !== 'movements';
}

// ============================================================================
// Event Listeners
// ============================================================================

document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.adminTab));
});

orderStatusChipsEl.addEventListener('click', (e) => {
  const chip = e.target.closest('[data-order-status-chip]');
  if (!chip) return;
  state.orderStatusFilter = chip.dataset.orderStatusChip;
  renderOrders();
});

orderZoneFilterEl.addEventListener('change', () => {
  state.orderZoneFilter = orderZoneFilterEl.value;
  renderOrders();
});

orderPaymentFilterEl.addEventListener('change', () => {
  state.orderPaymentFilter = orderPaymentFilterEl.value;
  renderOrders();
});

orderSearchInputEl.addEventListener('input', () => {
  state.orderSearch = orderSearchInputEl.value;
  renderOrders();
});

ordersListEl.addEventListener('click', async (e) => {
  const saveBtn = e.target.closest('[data-save-dispatch]');
  if (!saveBtn) return;

  const card = saveBtn.closest('.order-card');
  if (!card) return;
  const orderId = card.dataset.orderId;
  const fulfillmentStatus = card.querySelector('.dispatch-status-select').value;
  const paymentStatus = card.querySelector('.dispatch-payment-select').value;
  const assignedDriver = card.querySelector('.dispatch-driver-select').value;
  const trackingNote = card.querySelector('.dispatch-note-input').value;

  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving…';

  try {
    await updateOrderDispatch({
      orderId,
      fulfillmentStatus,
      paymentStatus,
      assignedDriver,
      trackingNote,
    });
    await refreshAllData();
    showToast('Dispatch status & route updated.');
  } catch (err) {
    showToast(`Error: ${err.message}`);
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Dispatch Update';
  }
});

invCategoryFilterEl.addEventListener('change', () => {
  state.invCategory = invCategoryFilterEl.value;
  renderInventory();
});

invLowStockOnlyEl.addEventListener('change', () => {
  state.invLowStockOnly = invLowStockOnlyEl.checked;
  renderInventory();
});

invSearchInputEl.addEventListener('input', () => {
  state.invSearch = invSearchInputEl.value;
  renderInventory();
});

inventoryTableBodyEl.addEventListener('click', async (e) => {
  const row = e.target.closest('tr[data-inv-product-id]');
  if (!row) return;
  const productId = row.dataset.invProductId;
  const product = getProducts().find((p) => p.id === productId);
  if (!product) return;

  const restockBtn = e.target.closest('[data-quick-restock]');
  if (restockBtn) {
    const qty = Number(restockBtn.dataset.quickRestock);
    restockBtn.disabled = true;
    try {
      await adjustInventory({
        productId,
        delta: qty,
        reason: 'warehouse_restock',
        reference: 'QUICK-RESTOCK',
        notes: `Quick restock +${qty} ${product.unitPlural.toLowerCase()}`,
      });
      await refreshAllData();
      showToast(`Added +${qty} ${product.unitPlural.toLowerCase()} to ${product.name}`);
    } catch (err) {
      showToast(`Error: ${err.message}`);
      restockBtn.disabled = false;
    }
    return;
  }

  if (e.target.closest('[data-open-adjust]')) {
    document.getElementById('adjust-product-id').value = product.id;
    document.getElementById('adjust-modal-subtitle').textContent =
      `${product.name} (${product.sku}) — Current stock: ${product.stockQuantity} ${product.unitPlural}`;
    document.getElementById('adjust-mode').value = 'add';
    document.getElementById('adjust-qty-label').textContent = 'Quantity to Add';
    document.getElementById('adjust-qty-value').value = '10';
    document.getElementById('adjust-reason').value = 'warehouse_restock';
    document.getElementById('adjust-reference').value = '';
    document.getElementById('adjust-notes').value = '';
    adjustErrorEl.hidden = true;
    adjustModal.showModal();
  }
});

document.getElementById('adjust-mode').addEventListener('change', (e) => {
  const mode = e.target.value;
  const label = document.getElementById('adjust-qty-label');
  const reason = document.getElementById('adjust-reason');
  if (mode === 'add') {
    label.textContent = 'Quantity to Add';
    reason.value = 'warehouse_restock';
  } else if (mode === 'deduct') {
    label.textContent = 'Quantity to Deduct';
    reason.value = 'damaged_shrinkage';
  } else {
    label.textContent = 'New Exact Stock Count';
    reason.value = 'manual_adjustment';
  }
});

adjustForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  adjustErrorEl.hidden = true;

  const productId = document.getElementById('adjust-product-id').value;
  const product = getProducts().find((p) => p.id === productId);
  if (!product) return;

  const mode = document.getElementById('adjust-mode').value;
  const val = Math.floor(Number(document.getElementById('adjust-qty-value').value) || 0);
  const reason = document.getElementById('adjust-reason').value;
  const reference = document.getElementById('adjust-reference').value;
  const notes = document.getElementById('adjust-notes').value;

  let delta = val;
  if (mode === 'deduct') delta = -Math.abs(val);
  else if (mode === 'set') delta = val - product.stockQuantity;

  if (delta === 0) {
    adjustErrorEl.textContent = 'Resulting stock change is 0. Enter a different quantity.';
    adjustErrorEl.hidden = false;
    return;
  }

  try {
    await adjustInventory({ productId, delta, reason, reference, notes });
    adjustModal.close();
    await refreshAllData();
    showToast(`Updated stock for ${product.sku}`);
  } catch (err) {
    adjustErrorEl.textContent = err.message;
    adjustErrorEl.hidden = false;
  }
});

document.getElementById('open-add-product-btn').addEventListener('click', () => {
  addProductForm.reset();
  addProductErrorEl.hidden = true;
  addProductModal.showModal();
});

addProductForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  addProductErrorEl.hidden = true;

  const unitLabel = document.getElementById('new-prod-unit').value.trim() || 'Case';
  const payload = {
    sku: document.getElementById('new-prod-sku').value,
    category: document.getElementById('new-prod-category').value,
    name: document.getElementById('new-prod-name').value,
    unitLabel,
    unitPlural: unitLabel.endsWith('s') ? unitLabel : `${unitLabel}s`,
    basePrice: Number(document.getElementById('new-prod-price').value),
    stockQuantity: Number(document.getElementById('new-prod-stock').value),
    reorderPoint: Number(document.getElementById('new-prod-reorder').value),
    smartSnacks: document.getElementById('new-prod-smart-snacks').checked,
    shortDesc: document.getElementById('new-prod-desc').value,
  };

  try {
    await createCatalogProduct(payload);
    addProductModal.close();
    await refreshAllData();
    showToast(`Added ${payload.name} to catalog & inventory.`);
  } catch (err) {
    addProductErrorEl.textContent = err.message;
    addProductErrorEl.hidden = false;
  }
});

movReasonFilterEl.addEventListener('change', () => {
  state.movReason = movReasonFilterEl.value;
  renderMovements();
});

movSearchInputEl.addEventListener('input', () => {
  state.movSearch = movSearchInputEl.value;
  renderMovements();
});

document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById(btn.dataset.closeDialog)?.close();
  });
});

resetDemoBtn.addEventListener('click', async () => {
  resetLocalDemoData();
  await refreshAllData();
  showToast('Reset local demo orders & Elk Grove warehouse stock.');
});

signOutBtn.addEventListener('click', async () => {
  await signOutStaff();
  await bootPortal();
});

loginFormEl.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginErrorEl.hidden = true;
  const email = document.getElementById('admin-login-email').value;
  const password = document.getElementById('admin-login-password').value;

  try {
    await signInStaff(email, password);
    await bootPortal();
  } catch (err) {
    loginErrorEl.textContent = err.message;
    loginErrorEl.hidden = false;
  }
});

async function bootPortal() {
  populateZoneDropdown();
  const session = await getStaffSession();
  state.mode = session.mode;

  if (session.mode === 'demo') {
    modePillEl.textContent = 'Local Demo Ops Mode';
    modePillEl.className = 'db-status-pill is-demo';
    resetDemoBtn.hidden = false;
    signOutBtn.hidden = true;
    authGateEl.hidden = true;
    dashboardEl.hidden = false;
    await refreshAllData();
    return;
  }

  resetDemoBtn.hidden = true;
  if (!session.user) {
    modePillEl.textContent = 'Supabase Auth Required';
    modePillEl.className = 'db-status-pill is-warn';
    signOutBtn.hidden = true;
    dashboardEl.hidden = true;
    authGateEl.hidden = false;
    return;
  }

  modePillEl.textContent = `Live Supabase • ${session.user.email}`;
  modePillEl.className = 'db-status-pill is-live';
  signOutBtn.hidden = false;
  authGateEl.hidden = true;
  dashboardEl.hidden = false;
  await refreshAllData();
}

bootPortal();
