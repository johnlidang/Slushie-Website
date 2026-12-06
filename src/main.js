import { getProductById } from './data/products.js';
import { cartStore } from './state/cartStore.js';
import { fetchCatalogProducts } from './services/storeApi.js';
import { createCatalogController } from './components/catalog.js';
import { createProductModalController } from './components/productModal.js';
import { createCartDrawerController } from './components/cartDrawer.js';

const toastContainer = document.getElementById('toast-container');

function showToast(message, { onViewCart } = {}) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <span>${message}</span>
    ${onViewCart ? '<button type="button" class="toast-action-btn">View Order</button>' : ''}
  `;

  if (onViewCart) {
    toast.querySelector('.toast-action-btn').addEventListener('click', () => {
      toast.remove();
      onViewCart();
    });
  }

  toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3800);
}

const cartDrawer = createCartDrawerController({ cartStore });

function handleAddToCart(productId, quantity) {
  const product = getProductById(productId);
  if (!product) return;

  cartStore.addItem(productId, quantity);
  const unitText = quantity === 1 ? product.unitLabel : product.unitPlural;
  showToast(`Added ${quantity} ${unitText} of ${product.name}`, {
    onViewCart: () => cartDrawer.open(),
  });
}

const productModal = createProductModalController({
  onAddToCart: handleAddToCart,
});

const catalog = createCatalogController({
  onAddToCart: handleAddToCart,
  onOpenDetails: (productId) => productModal.open(productId),
});

// Wire header & footer category jump links
document.querySelectorAll('[data-nav-category]').forEach((link) => {
  link.addEventListener('click', () => {
    catalog.setCategory(link.dataset.navCategory);
  });
});

// Wire hero Smart Snacks CTA
const heroSmartSnacksCta = document.getElementById('hero-smart-snacks-cta');
if (heroSmartSnacksCta) {
  heroSmartSnacksCta.addEventListener('click', () => {
    catalog.setCategory('concentrates', { smartSnacksOnly: true });
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  });
}

// Hydrate live products & Elk Grove inventory from Supabase (falls back cleanly if .env.local isn't set yet)
const dbStatusPill = document.getElementById('db-status-pill');

async function initDatabaseSync() {
  const result = await fetchCatalogProducts();
  if (!dbStatusPill) return;

  dbStatusPill.textContent = result.message;
  dbStatusPill.classList.remove('is-live', 'is-demo', 'is-warn');
  if (result.source === 'supabase') {
    dbStatusPill.classList.add('is-live');
  } else if (result.source === 'demo') {
    dbStatusPill.classList.add('is-demo');
  } else {
    dbStatusPill.classList.add('is-warn');
  }
}

initDatabaseSync();
