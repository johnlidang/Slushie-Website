import { getProductById } from './data/products.js';
import { cartStore } from './state/cartStore.js';
import {
  fetchCatalogProducts,
  verifyStripeReturnSession,
} from './services/storeApi.js';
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
  }, 4200);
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

// Hydrate live products & handle Stripe Checkout return (?checkout=success&session_id=...)
const dbStatusPill = document.getElementById('db-status-pill');

async function handleStripeReturnIfPresent() {
  const params = new URLSearchParams(window.location.search);
  const checkoutState = params.get('checkout');
  const sessionId = params.get('session_id');

  if (!checkoutState) return;

  // Clean URL immediately
  window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);

  if (checkoutState === 'cancelled') {
    showToast('Stripe checkout was cancelled — your items are still saved in your cart.', {
      onViewCart: () => cartDrawer.open(),
    });
    return;
  }

  if (checkoutState === 'success' && sessionId) {
    try {
      const confirmation = await verifyStripeReturnSession(sessionId);
      cartStore.clearCart();
      cartDrawer.showConfirmedOrder(confirmation);
    } catch (err) {
      showToast(`Stripe verification note: ${err.message}`, {
        onViewCart: () => cartDrawer.open(),
      });
    }
  }
}

async function initApp() {
  const result = await fetchCatalogProducts();
  if (dbStatusPill) {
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

  await handleStripeReturnIfPresent();
}

initApp();
