import { fetchCatalogProducts } from './services/storeApi.js';
import { createCatalogController } from './components/catalog.js';
import { createProductModalController } from './components/productModal.js';
import { createPolicyDrawerController } from './components/policyDrawer.js';
import { createDistrictInquiryModalController } from './components/districtInquiryModal.js';

const policyDrawer = createPolicyDrawerController();
const districtInquiryModal = createDistrictInquiryModalController();

function getPresetOptions(presetName) {
  if (presetName === 'piggyback') {
    return {
      presetNeeds: ['Consortium / Piggyback Bid Info', 'W-9 & Smart Snacks PFS Packet'],
      modalTitle: 'Request Consortium & Piggyback Bid Info',
    };
  }
  if (presetName === 'placement') {
    return {
      presetNeeds: ['Machine Placement Program', 'Consortium / Piggyback Bid Info'],
      modalTitle: 'Request Machine Placement',
    };
  }
  return {
    presetNeeds: ['Machine Placement Program', 'Consortium / Piggyback Bid Info'],
    modalTitle: 'Partner With Us / Join the Consortium',
  };
}

function handleRequestInfo(product, triggerEl = null) {
  if (!product) {
    districtInquiryModal.open(triggerEl);
    return;
  }

  if (product.category === 'machines') {
    districtInquiryModal.open(triggerEl, {
      presetNeeds: ['Machine Placement Program', 'Consortium / Piggyback Bid Info'],
      modalTitle: 'Request Machine Placement',
      prefillNote: `Interested in commercial machine placement for ${product.name} (SKU: ${product.sku}).`,
    });
    return;
  }

  if (product.category === 'concentrates') {
    districtInquiryModal.open(triggerEl, {
      presetNeeds: ['Free Sample Kit', 'W-9 & Smart Snacks PFS Packet'],
      modalTitle: 'Request Program Info & Sample Kit',
      prefillNote: `Interested in ${product.name} (SKU: ${product.sku}) for our district slushie program.`,
    });
    return;
  }

  districtInquiryModal.open(triggerEl, {
    presetNeeds: ['Machine Placement Program', 'Consortium / Piggyback Bid Info'],
    modalTitle: 'Request Program Info',
    prefillNote: `Interested in consortium supply info for ${product.name} (SKU: ${product.sku}).`,
  });
}

// Wire footer & support policy slide-over triggers
document.querySelectorAll('[data-open-policy]').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    policyDrawer.open(trigger.dataset.openPolicy, trigger);
  });
});

// Wire general Consortium Inquiry modal triggers
document.querySelectorAll('[data-open-inquiry]').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const preset = getPresetOptions(trigger.dataset.inquiryPreset);
    districtInquiryModal.open(trigger, preset);
  });
});

const productModal = createProductModalController({
  onRequestInfo: handleRequestInfo,
});

const catalog = createCatalogController({
  onRequestInfo: handleRequestInfo,
  onOpenDetails: (productId, triggerEl) => productModal.open(productId, triggerEl),
});

// Wire footer showcase category jump links
document.querySelectorAll('[data-nav-category]').forEach((link) => {
  link.addEventListener('click', () => {
    catalog.setCategory(link.dataset.navCategory);
  });
});

async function initApp() {
  await fetchCatalogProducts();
}

initApp();
