import { STORE_CONFIG } from '../data/storeConfig.js';
import { POLICIES, getPolicyById } from '../data/policies.js';
import { escapeAttr } from '../data/products.js';

export function createPolicyDrawerController() {
  const drawer = document.getElementById('policy-drawer');
  const backdrop = document.getElementById('policy-backdrop');

  let isOpen = false;
  let activePolicyId = POLICIES[0].id;
  let lastTriggerEl = null;

  function render() {
    if (!drawer) return;
    const policy = getPolicyById(activePolicyId);

    const tabsHtml = POLICIES.map(
      (p) => `
        <button
          type="button"
          class="policy-tab-btn ${p.id === policy.id ? 'is-active' : ''}"
          data-policy-switch="${escapeAttr(p.id)}"
          aria-pressed="${p.id === policy.id}"
        >
          ${escapeAttr(p.shortLabel)}
        </button>
      `
    ).join('');

    const highlightsHtml = policy.highlights
      .map((item) => `<li>${escapeAttr(item)}</li>`)
      .join('');

    const sectionsHtml = policy.sections
      .map((sec) => {
        const paragraphs = (sec.body || [])
          .map((p) => `<p>${escapeAttr(p)}</p>`)
          .join('');
        const bullets = sec.bullets?.length
          ? `<ul>${sec.bullets.map((b) => `<li>${escapeAttr(b)}</li>`).join('')}</ul>`
          : '';
        return `
          <section class="policy-section">
            <h3>${escapeAttr(sec.heading)}</h3>
            ${paragraphs}
            ${bullets}
          </section>
        `;
      })
      .join('');

    drawer.innerHTML = `
      <div class="policy-drawer-header">
        <div>
          <span class="policy-kicker">Policies &amp; Support • ${escapeAttr(STORE_CONFIG.brandName)}</span>
          <h2 id="policy-drawer-title" class="policy-drawer-title">${escapeAttr(policy.title)}</h2>
          <p class="policy-effective">${escapeAttr(policy.effectiveDate)} • ${escapeAttr(STORE_CONFIG.city)}</p>
        </div>
        <button type="button" class="icon-close-btn" data-policy-close aria-label="Close policy panel">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div class="policy-tabs-strip" role="tablist" aria-label="Policy documents">
        ${tabsHtml}
      </div>

      <div class="policy-drawer-body">
        <div class="policy-highlights-card">
          <div class="policy-highlights-title">Key Highlights for School Buyers</div>
          <ul>${highlightsHtml}</ul>
        </div>
        ${sectionsHtml}
      </div>

      <div class="policy-drawer-footer">
        <div class="policy-contact-line">
          Questions? Call <strong>${escapeAttr(STORE_CONFIG.phone)}</strong> or email
          <a href="mailto:${escapeAttr(STORE_CONFIG.email)}">${escapeAttr(STORE_CONFIG.email)}</a>
        </div>
        <button type="button" class="btn btn-navy btn-sm" data-policy-close>Close</button>
      </div>
    `;
  }

  function open(policyId = 'privacy', triggerEl = null) {
    if (!drawer || !backdrop) return;
    activePolicyId = getPolicyById(policyId).id;
    lastTriggerEl = triggerEl || document.activeElement;

    render();

    isOpen = true;
    backdrop.hidden = false;
    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      drawer.classList.add('is-open');
    });
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');

    const closeBtn = drawer.querySelector('[data-policy-close]');
    closeBtn?.focus();
  }

  function close() {
    if (!drawer || !backdrop || !isOpen) return;
    isOpen = false;
    backdrop.classList.remove('is-open');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');

    // Only unlock body scroll if cart drawer isn't currently open
    const cartDrawer = document.getElementById('cart-drawer');
    if (!cartDrawer?.classList.contains('is-open')) {
      document.body.classList.remove('drawer-open');
    }

    setTimeout(() => {
      if (!isOpen) backdrop.hidden = true;
    }, 240);

    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  if (drawer && backdrop) {
    backdrop.addEventListener('click', close);

    drawer.addEventListener('click', (event) => {
      if (event.target.closest('[data-policy-close]')) {
        close();
        return;
      }

      const switchBtn = event.target.closest('[data-policy-switch]');
      if (switchBtn) {
        activePolicyId = switchBtn.dataset.policySwitch;
        render();
        const body = drawer.querySelector('.policy-drawer-body');
        if (body) body.scrollTop = 0;
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen) {
        close();
      }
    });
  }

  return { open, close };
}
