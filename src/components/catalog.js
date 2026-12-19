import { STORE_CONFIG } from '../data/storeConfig.js';
import {
  getProducts,
  getProductById,
  subscribeProducts,
  escapeAttr,
} from '../data/products.js';

export function createCatalogController({ onRequestInfo, onOpenDetails }) {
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
          product.programTag || '',
          ...product.badges,
          ...product.quickSpecs.map((s) => `${s.label} ${s.value}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    if (state.sortBy === 'smart-snacks') {
      list = [...list].sort((a, b) => Number(b.smartSnacks) - Number(a.smartSnacks));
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
    if (lower.includes('115v') || lower.includes('wrapped') || lower.includes('portion')) {
      return 'badge-blue';
    }
    return 'badge-slate';
  }

  function renderGrid() {
    const allProducts = getProducts();
    const filtered = getFilteredProducts();
    const activeCatLabel =
      STORE_CONFIG.categories.find((c) => c.id === state.category)?.label || 'All Program Items';

    resultsCountEl.textContent = `Showing ${filtered.length} of ${allProducts.length} program items in ${activeCatLabel}`;

    if (filtered.length === 0) {
      gridContainer.innerHTML = `
        <div class="empty-catalog">
          <h3>No matching program items found</h3>
          <p>Try clearing your search or switching category tabs to view all available machines and flavors.</p>
          <button type="button" class="btn btn-secondary" id="reset-filters-btn">
            Reset Showcase Filters
          </button>
        </div>
      `;
      return;
    }

    gridContainer.innerHTML = filtered
      .map((product) => {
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
        const availabilityText =
          product.availabilityLabel ||
          (product.category === 'machines'
            ? 'Ready for District Placement'
            : 'Stocked in Elk Grove Hub');
        const programTag =
          product.programTag ||
          (product.category === 'machines'
            ? 'Equipment Placement Program'
            : product.smartSnacks
              ? 'USDA Smart Snacks Compliant'
              : 'Scheduled Route Supply');
        const programNote =
          product.programNote || 'Included in California K-12 consortium programs';
        const ctaLabel =
          product.category === 'machines' ? 'Request Machine Placement' : 'Request Program Info';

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
                <span class="stock-dot-label">${availabilityText}</span>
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

              <div class="product-program-block">
                <div class="program-tag-line">${escapeAttr(programTag)}</div>
                <div class="program-note-line">${escapeAttr(programNote)}</div>
              </div>

              <div class="product-actions">
                <button type="button" class="btn btn-primary card-add-btn" data-action="request-info">
                  ${ctaLabel}
                </button>
              </div>

              <button type="button" class="card-specs-link" data-action="open-details">
                View Full Specs &amp; Compliance →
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
    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;

    const action = actionEl.dataset.action;
    if (action === 'request-info') {
      const product = getProductById(productId);
      if (product) onRequestInfo(product, actionEl);
    } else if (action === 'open-details') {
      onOpenDetails(productId, actionEl);
    }
  });

  gridContainer.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const media = event.target.closest('.product-media[data-action="open-details"]');
    if (!media) return;
    event.preventDefault();
    const card = media.closest('.product-card');
    if (card) onOpenDetails(card.dataset.productId, media);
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
