import { STORE_CONFIG } from '../data/storeConfig.js';
import {
  getProducts,
  subscribeProducts,
  formatCurrency,
  escapeAttr,
} from '../data/products.js';

export function createCatalogController({ onAddToCart, onOpenDetails }) {
  const tabsContainer = document.getElementById('category-tabs');
  const gridContainer = document.getElementById('product-grid');
  const resultsCountEl = document.getElementById('catalog-results-count');
  const searchInput = document.getElementById('catalog-search');
  const sortSelect = document.getElementById('catalog-sort');
  const smartSnacksCheckbox = document.getElementById('smart-snacks-only');

  const state = {
    category: 'all',
    smartSnacksOnly: false,
    searchQuery: '',
    sortBy: 'featured',
  };

  function getCategoryCount(categoryId) {
    const products = getProducts();
    if (categoryId === 'all') return products.length;
    return products.filter((p) => p.category === categoryId).length;
  }

  function renderTabs() {
    tabsContainer.innerHTML = STORE_CONFIG.categories
      .map((cat) => {
        const isActive = state.category === cat.id;
        return `
          <button
            type="button"
            role="tab"
            class="category-tab ${isActive ? 'is-active' : ''}"
            aria-selected="${isActive}"
            data-category="${cat.id}"
          >
            <span>${cat.label}</span>
            <span class="tab-count">${getCategoryCount(cat.id)}</span>
          </button>
        `;
      })
      .join('');
  }

  function getFilteredProducts() {
    const query = state.searchQuery.trim().toLowerCase();
    const products = getProducts();

    let list = products.filter((product) => {
      if (state.category !== 'all' && product.category !== state.category) {
        return false;
      }
      if (state.smartSnacksOnly && !product.smartSnacks) {
        return false;
      }
      if (query) {
        const haystack = [
          product.name,
          product.sku,
          product.shortDesc,
          ...product.badges,
          ...product.quickSpecs.map((s) => `${s.label} ${s.value}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    if (state.sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.basePrice - b.basePrice);
    } else if (state.sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.basePrice - a.basePrice);
    } else if (state.sortBy === 'name-asc') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }

  function getBadgeClass(badgeText) {
    const lower = badgeText.toLowerCase();
    if (lower.includes('100%') || lower.includes('smart snacks')) return 'badge-green';
    if (lower.includes('nsf') || lower.includes('popular') || lower.includes('volume')) {
      return 'badge-navy';
    }
    if (lower.includes('5:1') || lower.includes('115v') || lower.includes('wrapped')) {
      return 'badge-blue';
    }
    return 'badge-slate';
  }

  function getBulkHintText(product) {
    const discountTiers = (product.bulkTiers || []).filter((t) => t.discountPct > 0);
    if (!discountTiers.length) return '';
    return discountTiers
      .map((t) => `${t.minQty}+ ${product.unitPlural.toLowerCase()}: ${t.discountPct}% off`)
      .join(' • ');
  }

  function renderGrid() {
    const allProducts = getProducts();
    const filtered = getFilteredProducts();
    const activeCatLabel =
      STORE_CONFIG.categories.find((c) => c.id === state.category)?.label || 'All Products';

    resultsCountEl.textContent = `Showing ${filtered.length} of ${allProducts.length} products in ${activeCatLabel}`;

    if (filtered.length === 0) {
      gridContainer.innerHTML = `
        <div class="empty-catalog">
          <h3>No matching wholesale items found</h3>
          <p>Try clearing your search or switching category tabs to view all available stock.</p>
          <button type="button" class="btn btn-secondary" id="reset-filters-btn">
            Reset Catalog Filters
          </button>
        </div>
      `;
      return;
    }

    gridContainer.innerHTML = filtered
      .map((product) => {
        const bulkHint = getBulkHintText(product);
        const badgesHtml = product.badges
          .map((b) => `<span class="badge ${getBadgeClass(b)}">${b}</span>`)
          .join('');

        const specsHtml = product.quickSpecs
          .map(
            (spec) => `
            <div class="quick-spec-cell">
              <span class="quick-spec-label">${spec.label}</span>
              <span class="quick-spec-value">${spec.value}</span>
            </div>
          `
          )
          .join('');

        const safeName = escapeAttr(product.name);
        const stockQty = Number.isFinite(product.stockQuantity) ? product.stockQuantity : 0;
        const isOutOfStock = stockQty <= 0;
        const isLowStock = stockQty > 0 && stockQty <= 5;
        const stockClass = isOutOfStock ? 'is-out' : isLowStock ? 'is-low' : '';
        const stockText = isOutOfStock
          ? 'Out of Stock'
          : `${stockQty} ${stockQty === 1 ? product.unitLabel.toLowerCase() : product.unitPlural.toLowerCase()} in stock`;

        return `
          <article class="product-card" data-product-id="${product.id}">
            <div class="product-media" data-action="open-details" role="button" tabindex="0" aria-label="View specs for ${safeName}">
              <div class="product-badges">${badgesHtml}</div>
              <img
                src="${product.image}"
                alt="${safeName}"
                loading="lazy"
                width="400"
                height="300"
              />
            </div>

            <div class="product-body">
              <div class="product-meta-row">
                <span class="product-sku">SKU: ${product.sku}</span>
                <span class="stock-dot-label ${stockClass}">${stockText}</span>
              </div>

              <h3 class="product-title">
                <button type="button" class="product-title-btn" data-action="open-details">
                  ${product.name}
                </button>
              </h3>

              <p class="product-desc">${product.shortDesc}</p>

              <div class="quick-specs" aria-label="Key product specifications">
                ${specsHtml}
              </div>

              <div class="product-pricing-block">
                <div class="price-line">
                  <span class="price-main">${formatCurrency(product.basePrice)}</span>
                  <span class="price-unit">/ ${product.unitLabel}</span>
                </div>
                ${bulkHint ? `<div class="tier-callout">Bulk Pricing: ${bulkHint}</div>` : ''}
              </div>

              <div class="product-actions">
                <div class="qty-stepper" aria-label="Quantity selector">
                  <button type="button" data-action="dec-qty" aria-label="Decrease quantity" ${isOutOfStock ? 'disabled' : ''}>−</button>
                  <input
                    type="number"
                    min="1"
                    max="${isOutOfStock ? 1 : stockQty}"
                    value="1"
                    class="card-qty-input"
                    aria-label="Quantity for ${safeName}"
                    ${isOutOfStock ? 'disabled' : ''}
                  />
                  <button type="button" data-action="inc-qty" aria-label="Increase quantity" ${isOutOfStock ? 'disabled' : ''}>+</button>
                </div>

                <button type="button" class="btn btn-primary card-add-btn" data-action="add-to-cart" ${isOutOfStock ? 'disabled' : ''}>
                  ${isOutOfStock ? 'Out of Stock' : 'Add to Order'}
                </button>
              </div>

              <button type="button" class="card-specs-link" data-action="open-details">
                View Full Specs &amp; Bulk Tiers →
              </button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function render() {
    renderTabs();
    renderGrid();
  }

  function setCategory(categoryId, { smartSnacksOnly = null } = {}) {
    state.category = categoryId;
    if (smartSnacksOnly !== null) {
      state.smartSnacksOnly = smartSnacksOnly;
      smartSnacksCheckbox.checked = smartSnacksOnly;
    } else if (categoryId !== 'all' && categoryId !== 'concentrates') {
      state.smartSnacksOnly = false;
      smartSnacksCheckbox.checked = false;
    }
    render();
  }

  function resetFilters() {
    state.category = 'all';
    state.smartSnacksOnly = false;
    state.searchQuery = '';
    state.sortBy = 'featured';
    smartSnacksCheckbox.checked = false;
    searchInput.value = '';
    sortSelect.value = 'featured';
    render();
  }

  // Event bindings
  tabsContainer.addEventListener('click', (event) => {
    const tab = event.target.closest('.category-tab');
    if (!tab) return;
    setCategory(tab.dataset.category);
  });

  smartSnacksCheckbox.addEventListener('change', () => {
    state.smartSnacksOnly = smartSnacksCheckbox.checked;
    if (state.smartSnacksOnly && state.category !== 'all' && state.category !== 'concentrates') {
      state.category = 'concentrates';
    }
    render();
  });

  searchInput.addEventListener('input', () => {
    state.searchQuery = searchInput.value;
    renderGrid();
  });

  sortSelect.addEventListener('change', () => {
    state.sortBy = sortSelect.value;
    renderGrid();
  });

  gridContainer.addEventListener('click', (event) => {
    if (event.target.closest('#reset-filters-btn')) {
      resetFilters();
      return;
    }

    const card = event.target.closest('.product-card');
    if (!card) return;
    const productId = card.dataset.productId;
    const qtyInput = card.querySelector('.card-qty-input');

    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;

    const action = actionEl.dataset.action;
    if (action === 'dec-qty') {
      const current = Math.max(1, parseInt(qtyInput.value, 10) || 1);
      qtyInput.value = String(Math.max(1, current - 1));
    } else if (action === 'inc-qty') {
      const current = Math.max(1, parseInt(qtyInput.value, 10) || 1);
      qtyInput.value = String(Math.min(999, current + 1));
    } else if (action === 'add-to-cart') {
      const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
      onAddToCart(productId, qty);
      qtyInput.value = '1';
    } else if (action === 'open-details') {
      onOpenDetails(productId);
    }
  });

  gridContainer.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const media = event.target.closest('.product-media[data-action="open-details"]');
    if (!media) return;
    event.preventDefault();
    const card = media.closest('.product-card');
    if (card) onOpenDetails(card.dataset.productId);
  });

  subscribeProducts(() => {
    render();
  });

  render();

  return {
    setCategory,
    resetFilters,
  };
}
