import {
  FALLBACK_PRODUCTS,
  getActiveTier,
  getEffectiveUnitPrice,
} from '../data/products.js';

const DEMO_DB_KEY = 'tropic_bev_demo_db_v2';

function buildInitialSeedState() {
  const products = FALLBACK_PRODUCTS.map((p) => ({
    ...p,
    isActive: true,
  }));

  const orders = [
    {
      id: 'demo-order-1042',
      orderRef: 'TBD-EG-261204-1042',
      schoolOrDistrict: 'Elk Grove Unified — Cosumnes Oaks High School',
      contactName: 'Marcus Alvarez',
      contactEmail: 'malvarez@egusd.example',
      contactPhone: '(916) 555-0142',
      poNumber: null,
      deliveryAddress: '8350 Lotz Pkwy',
      deliveryCity: 'Elk Grove',
      deliveryZip: '95757',
      deliveryZone: 'Elk Grove & Laguna',
      requestedDeliveryDate: '2026-12-05',
      paymentMethod: 'stripe_card',
      paymentStatus: 'paid',
      stripeSessionId: 'cs_test_demo_1042',
      fulfillmentStatus: 'delivered',
      assignedDriver: 'Elk Grove Route #1',
      trackingNote: 'Delivered to Cafeteria Receiving Door B — signed by M. Alvarez',
      subtotal: 651.2,
      bulkSavings: 20.8,
      deliveryFee: 0,
      estimatedTotal: 651.2,
      totalUnits: 8,
      createdAt: '2026-12-04T15:20:00.000Z',
      deliveredAt: '2026-12-05T17:10:00.000Z',
      items: [
        {
          productId: 'conc-blue-razz-100',
          sku: 'TBD-FJ-BR100',
          productName: 'Blue Raspberry 100% Fruit Juice Slushie Base',
          unitLabel: 'Case',
          quantity: 4,
          baseUnitPrice: 84.0,
          effectiveUnitPrice: 84.0,
          discountPct: 0,
          lineTotal: 336.0,
        },
        {
          productId: 'conc-mango-100',
          sku: 'TBD-FJ-MG100',
          productName: 'Tropical Mango 100% Fruit Juice Slushie Base',
          unitLabel: 'Case',
          quantity: 2,
          baseUnitPrice: 88.0,
          effectiveUnitPrice: 88.0,
          discountPct: 0,
          lineTotal: 176.0,
        },
        {
          productId: 'sup-cups-12oz',
          sku: 'TBD-SP-CUP12',
          productName: '12 oz Clear PET Slushie Cups & Dome Lids Combo',
          unitLabel: 'Case',
          quantity: 2,
          baseUnitPrice: 98.0,
          effectiveUnitPrice: 98.0,
          discountPct: 0,
          lineTotal: 196.0,
        },
      ].map((it) => ({ ...it })),
    },
    {
      id: 'demo-order-2189',
      orderRef: 'TBD-EG-261205-2189',
      schoolOrDistrict: 'Sacramento City USD — Rosemont High School',
      contactName: 'Denise Patel',
      contactEmail: 'dpatel@scusd.example',
      contactPhone: '(916) 555-0177',
      poNumber: 'PO-SCUSD-8812',
      deliveryAddress: '9594 Kiefer Blvd',
      deliveryCity: 'Sacramento',
      deliveryZip: '95827',
      deliveryZone: 'Sacramento County',
      requestedDeliveryDate: '2026-12-07',
      paymentMethod: 'purchase_order',
      paymentStatus: 'unpaid_po',
      stripeSessionId: null,
      fulfillmentStatus: 'out_for_delivery',
      assignedDriver: 'Sacramento North #2',
      trackingNote: 'Loaded on liftgate truck — ETA 9:30 AM Kitchen Gate',
      subtotal: 2904.2,
      bulkSavings: 25.8,
      deliveryFee: 0,
      estimatedTotal: 2904.2,
      totalUnits: 6,
      createdAt: '2026-12-05T19:45:00.000Z',
      deliveredAt: null,
      items: [
        {
          productId: 'mach-vf200-double',
          sku: 'TBD-EQ-200D',
          productName: 'TB-200 Double-Bowl Commercial Slushie Machine',
          unitLabel: 'Unit',
          quantity: 1,
          baseUnitPrice: 2495.0,
          effectiveUnitPrice: 2495.0,
          discountPct: 0,
          lineTotal: 2495.0,
        },
        {
          productId: 'conc-strawberry-100',
          sku: 'TBD-FJ-SB100',
          productName: 'Strawberry Banana 100% Fruit Juice Slushie Base',
          unitLabel: 'Case',
          quantity: 5,
          baseUnitPrice: 86.0,
          effectiveUnitPrice: 80.84,
          discountPct: 6,
          lineTotal: 404.2,
        },
      ],
    },
    {
      id: 'demo-order-3094',
      orderRef: 'TBD-EG-261206-3094',
      schoolOrDistrict: 'Folsom Cordova USD — Vista del Lago High School',
      contactName: 'Kevin Brooks',
      contactEmail: 'kbrooks@fcusd.example',
      contactPhone: '(916) 555-0163',
      poNumber: 'PO-FCUSD-4421',
      deliveryAddress: '1970 Broadstone Pkwy',
      deliveryCity: 'Folsom',
      deliveryZip: '95630',
      deliveryZone: 'Placer & Yolo Counties',
      requestedDeliveryDate: '2026-12-08',
      paymentMethod: 'purchase_order',
      paymentStatus: 'unpaid_po',
      stripeSessionId: null,
      fulfillmentStatus: 'received',
      assignedDriver: '',
      trackingNote: 'Awaiting pallet pick in Elk Grove warehouse',
      subtotal: 418.0,
      bulkSavings: 0,
      deliveryFee: 45,
      estimatedTotal: 463.0,
      totalUnits: 6,
      createdAt: '2026-12-06T16:10:00.000Z',
      deliveredAt: null,
      items: [
        {
          productId: 'conc-cherry-100',
          sku: 'TBD-FJ-WC100',
          productName: 'Wild Cherry 100% Fruit Juice Slushie Base',
          unitLabel: 'Case',
          quantity: 4,
          baseUnitPrice: 84.0,
          effectiveUnitPrice: 84.0,
          discountPct: 0,
          lineTotal: 336.0,
        },
        {
          productId: 'sup-straws-spoon',
          sku: 'TBD-SP-STR2K',
          productName: '8" Jumbo Individually Wrapped Spoon Straws',
          unitLabel: 'Case',
          quantity: 2,
          baseUnitPrice: 34.0,
          effectiveUnitPrice: 34.0,
          discountPct: 0,
          lineTotal: 68.0,
        },
      ],
    },
  ];

  // Ensure line totals & subtotals match exactly
  for (const ord of orders) {
    let rawSum = 0;
    let netSum = 0;
    let units = 0;
    for (const it of ord.items) {
      rawSum += it.baseUnitPrice * it.quantity;
      netSum += it.lineTotal;
      units += it.quantity;
    }
    ord.subtotal = Math.round(netSum * 100) / 100;
    ord.bulkSavings = Math.round((rawSum - netSum) * 100) / 100;
    ord.deliveryFee = ord.subtotal >= 500 ? 0 : 45;
    ord.estimatedTotal = Math.round((ord.subtotal + ord.deliveryFee) * 100) / 100;
    ord.totalUnits = units;
  }

  const movements = [
    {
      id: 'mov-seed-1',
      productId: 'conc-cherry-100',
      sku: 'TBD-FJ-WC100',
      productName: 'Wild Cherry 100% Fruit Juice Slushie Base',
      delta: -4,
      quantityAfter: 34,
      reason: 'order_placed',
      reference: 'TBD-EG-261206-3094',
      destination: 'Folsom Cordova USD — Vista del Lago High School — Folsom',
      notes: 'PO: PO-FCUSD-4421',
      createdAt: '2026-12-06T16:10:00.000Z',
    },
    {
      id: 'mov-seed-2',
      productId: 'mach-vf200-double',
      sku: 'TBD-EQ-200D',
      productName: 'TB-200 Double-Bowl Commercial Slushie Machine',
      delta: -1,
      quantityAfter: 9,
      reason: 'order_placed',
      reference: 'TBD-EG-261205-2189',
      destination: 'Sacramento City USD — Rosemont High School — Sacramento',
      notes: 'PO: PO-SCUSD-8812',
      createdAt: '2026-12-05T19:45:00.000Z',
    },
    {
      id: 'mov-seed-3',
      productId: 'conc-strawberry-100',
      sku: 'TBD-FJ-SB100',
      productName: 'Strawberry Banana 100% Fruit Juice Slushie Base',
      delta: -5,
      quantityAfter: 42,
      reason: 'order_placed',
      reference: 'TBD-EG-261205-2189',
      destination: 'Sacramento City USD — Rosemont High School — Sacramento',
      notes: 'PO: PO-SCUSD-8812',
      createdAt: '2026-12-05T19:45:00.000Z',
    },
    {
      id: 'mov-seed-4',
      productId: 'conc-blue-razz-100',
      sku: 'TBD-FJ-BR100',
      productName: 'Blue Raspberry 100% Fruit Juice Slushie Base',
      delta: 25,
      quantityAfter: 48,
      reason: 'warehouse_restock',
      reference: 'PO-VENDOR-774',
      destination: 'Elk Grove Warehouse',
      notes: 'Morning pallet receiving from California bottling plant',
      createdAt: '2026-12-05T14:00:00.000Z',
    },
    {
      id: 'mov-seed-5',
      productId: 'conc-blue-razz-100',
      sku: 'TBD-FJ-BR100',
      productName: 'Blue Raspberry 100% Fruit Juice Slushie Base',
      delta: -4,
      quantityAfter: 23,
      reason: 'order_placed',
      reference: 'TBD-EG-261204-1042',
      destination: 'Elk Grove Unified — Cosumnes Oaks High School — Elk Grove',
      notes: 'Paid online via Stripe',
      createdAt: '2026-12-04T15:20:00.000Z',
    },
  ];

  return { products, orders, movements };
}

function readState() {
  try {
    const raw = localStorage.getItem(DEMO_DB_KEY);
    if (!raw) {
      const seed = buildInitialSeedState();
      localStorage.setItem(DEMO_DB_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.products) || !Array.isArray(parsed.orders)) {
      const seed = buildInitialSeedState();
      localStorage.setItem(DEMO_DB_KEY, JSON.stringify(seed));
      return seed;
    }
    return parsed;
  } catch {
    return buildInitialSeedState();
  }
}

function writeState(state) {
  try {
    localStorage.setItem(DEMO_DB_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function getDemoProducts() {
  const state = readState();
  return state.products.filter((p) => p.isActive !== false);
}

export function getDemoOrders() {
  const state = readState();
  return [...state.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function getDemoMovements() {
  const state = readState();
  return [...(state.movements || [])].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
}

export function placeDemoOrder({
  schoolOrDistrict,
  contactName,
  contactEmail,
  contactPhone,
  poNumber,
  deliveryAddress,
  deliveryCity,
  deliveryZip,
  deliveryZone,
  requestedDeliveryDate,
  paymentMethod = 'purchase_order',
  paymentStatus = 'unpaid_po',
  stripeSessionId = null,
  notes = null,
  items = [],
}) {
  const state = readState();

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Order must contain at least one item.');
  }

  // Idempotency check if stripeSessionId is supplied
  if (stripeSessionId) {
    const existing = state.orders.find((o) => o.stripeSessionId === stripeSessionId);
    if (existing) {
      return {
        savedToDatabase: false,
        orderId: existing.id,
        refId: existing.orderRef,
        district: existing.schoolOrDistrict,
        contactName: existing.contactName || '',
        contactEmail: existing.contactEmail || '',
        po: existing.poNumber || 'Paid via Stripe (Test Mode)',
        paymentMethod: existing.paymentMethod,
        paymentStatus: existing.paymentStatus,
        deliveryAddress: existing.deliveryAddress,
        deliveryCity: existing.deliveryCity,
        deliveryZip: existing.deliveryZip,
        deliveryZone: existing.deliveryZone,
        totalUnits: existing.totalUnits,
        lineCount: existing.items.length,
        estimatedTotal: existing.estimatedTotal,
      };
    }
  }

  let rawSubtotal = 0;
  let subtotal = 0;
  let totalUnits = 0;
  const orderItems = [];

  for (const entry of items) {
    const qty = Math.floor(Number(entry.quantity) || 0);
    if (qty <= 0) throw new Error('Invalid item quantity.');

    const product = state.products.find((p) => p.id === entry.productId && p.isActive !== false);
    if (!product) throw new Error(`Product ${entry.productId} is unavailable.`);
    if (product.stockQuantity < qty) {
      throw new Error(
        `Only ${product.stockQuantity} ${product.unitPlural.toLowerCase()} remaining in stock for ${product.name}.`
      );
    }

    const tier = getActiveTier(product, qty);
    const unitPrice = getEffectiveUnitPrice(product, qty);
    const lineRaw = Math.round(product.basePrice * qty * 100) / 100;
    const lineTotal = Math.round(unitPrice * qty * 100) / 100;

    rawSubtotal += lineRaw;
    subtotal += lineTotal;
    totalUnits += qty;

    orderItems.push({
      productId: product.id,
      sku: product.sku,
      productName: product.name,
      unitLabel: product.unitLabel,
      quantity: qty,
      baseUnitPrice: product.basePrice,
      effectiveUnitPrice: unitPrice,
      discountPct: tier.discountPct || 0,
      lineTotal,
    });
  }

  subtotal = Math.round(subtotal * 100) / 100;
  const bulkSavings = Math.round((rawSubtotal - subtotal) * 100) / 100;
  const deliveryFee = subtotal >= 500 ? 0 : 45;
  const estimatedTotal = Math.round((subtotal + deliveryFee) * 100) / 100;

  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  const orderRef = `TBD-EG-${yy}${mm}${dd}-${rand}`;
  const orderId = `demo-ord-${Date.now()}-${rand}`;
  const cleanSchool =
    schoolOrDistrict?.trim() || 'Northern California School District Buyer';
  const cleanCity = deliveryCity?.trim() || '';
  const destination = cleanCity ? `${cleanSchool} — ${cleanCity}` : cleanSchool;

  // Decrement stock & log movements
  for (const item of orderItems) {
    const product = state.products.find((p) => p.id === item.productId);
    product.stockQuantity -= item.quantity;
    state.movements.unshift({
      id: `mov-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      productId: product.id,
      sku: product.sku,
      productName: product.name,
      delta: -item.quantity,
      quantityAfter: product.stockQuantity,
      reason: 'order_placed',
      reference: orderRef,
      destination,
      notes:
        paymentMethod === 'stripe_card'
          ? 'Paid online via Stripe (Demo Mode)'
          : poNumber?.trim()
            ? `PO: ${poNumber.trim()}`
            : 'District PO Order',
      createdAt: now.toISOString(),
    });
  }

  const orderRecord = {
    id: orderId,
    orderRef,
    schoolOrDistrict: cleanSchool,
    contactName: contactName?.trim() || null,
    contactEmail: contactEmail?.trim() || null,
    contactPhone: contactPhone?.trim() || null,
    poNumber: poNumber?.trim() || null,
    deliveryAddress: deliveryAddress?.trim() || null,
    deliveryCity: cleanCity || null,
    deliveryZip: deliveryZip?.trim() || null,
    deliveryZone: deliveryZone?.trim() || null,
    requestedDeliveryDate: requestedDeliveryDate || null,
    paymentMethod,
    paymentStatus,
    stripeSessionId,
    fulfillmentStatus: 'received',
    assignedDriver: '',
    trackingNote: '',
    subtotal,
    bulkSavings,
    deliveryFee,
    estimatedTotal,
    totalUnits,
    notes: notes?.trim() || null,
    createdAt: now.toISOString(),
    deliveredAt: null,
    items: orderItems,
  };

  state.orders.unshift(orderRecord);
  writeState(state);

  return {
    savedToDatabase: false,
    orderId,
    refId: orderRef,
    district: cleanSchool,
    contactName: contactName?.trim() || '',
    contactEmail: contactEmail?.trim() || '',
    po:
      poNumber?.trim() ||
      (paymentMethod === 'stripe_card' ? 'Paid via Stripe (Demo)' : 'Pending District PO #'),
    paymentMethod,
    paymentStatus,
    deliveryAddress: orderRecord.deliveryAddress,
    deliveryCity: orderRecord.deliveryCity,
    deliveryZip: orderRecord.deliveryZip,
    deliveryZone: orderRecord.deliveryZone,
    totalUnits,
    lineCount: orderItems.length,
    estimatedTotal,
  };
}

export function adjustDemoInventory({
  productId,
  delta,
  reason = 'warehouse_restock',
  reference = 'ELK-GROVE-HUB',
  notes = '',
}) {
  const state = readState();
  const product = state.products.find((p) => p.id === productId);
  if (!product) throw new Error('Product not found.');

  const numDelta = Math.trunc(Number(delta) || 0);
  if (numDelta === 0) throw new Error('Adjustment delta cannot be zero.');

  const nextQty = product.stockQuantity + numDelta;
  if (nextQty < 0) {
    throw new Error(
      `Cannot reduce stock below 0 (current: ${product.stockQuantity}, delta: ${numDelta}).`
    );
  }

  product.stockQuantity = nextQty;
  state.movements.unshift({
    id: `mov-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    productId: product.id,
    sku: product.sku,
    productName: product.name,
    delta: numDelta,
    quantityAfter: nextQty,
    reason,
    reference: reference?.trim() || 'ELK-GROVE-HUB',
    destination: 'Elk Grove Warehouse',
    notes: notes?.trim() || null,
    createdAt: new Date().toISOString(),
  });

  writeState(state);
  return { productId: product.id, stockQuantity: nextQty };
}

export function updateDemoOrderDispatch({
  orderId,
  fulfillmentStatus,
  paymentStatus,
  assignedDriver,
  trackingNote,
}) {
  const state = readState();
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) throw new Error('Order not found.');

  const prevStatus = order.fulfillmentStatus;

  // Restore inventory if transitioning into cancelled
  if (prevStatus !== 'cancelled' && fulfillmentStatus === 'cancelled') {
    for (const item of order.items || []) {
      const product = state.products.find((p) => p.id === item.productId);
      if (product) {
        product.stockQuantity += item.quantity;
        state.movements.unshift({
          id: `mov-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          productId: product.id,
          sku: product.sku,
          productName: product.name,
          delta: item.quantity,
          quantityAfter: product.stockQuantity,
          reason: 'order_cancelled',
          reference: order.orderRef,
          destination: order.schoolOrDistrict,
          notes: 'Stock automatically restored upon order cancellation',
          createdAt: new Date().toISOString(),
        });
      }
    }
  }

  order.fulfillmentStatus = fulfillmentStatus;
  if (paymentStatus) order.paymentStatus = paymentStatus;
  order.assignedDriver = assignedDriver?.trim() || '';
  order.trackingNote = trackingNote?.trim() || '';
  if (fulfillmentStatus === 'delivered' && !order.deliveredAt) {
    order.deliveredAt = new Date().toISOString();
  }

  writeState(state);
  return order;
}

export function createDemoProduct(payload) {
  const state = readState();
  const cleanSku = payload.sku.trim().toUpperCase();
  if (state.products.some((p) => p.sku.toUpperCase() === cleanSku)) {
    throw new Error(`SKU ${cleanSku} already exists.`);
  }

  const id = `prod-${Date.now()}`;
  const stockQty = Math.max(0, Math.floor(Number(payload.stockQuantity) || 0));
  const reorderPt = Math.max(0, Math.floor(Number(payload.reorderPoint) || 10));
  const unitLabel = payload.unitLabel?.trim() || 'Case';
  const unitPlural = payload.unitPlural?.trim() || `${unitLabel}s`;

  const imageMap = {
    concentrates: '/images/concentrate-mango.jpg',
    machines: '/images/machine-double.jpg',
    supplies: '/images/supplies-cups.jpg',
  };

  const newProduct = {
    id,
    sku: cleanSku,
    category: payload.category,
    name: payload.name.trim(),
    shortDesc: payload.shortDesc.trim(),
    image: imageMap[payload.category] || '/images/concentrate-blue-raspberry.jpg',
    unitLabel,
    unitPlural,
    basePrice: Math.round(Number(payload.basePrice) * 100) / 100,
    smartSnacks: Boolean(payload.smartSnacks),
    stockQuantity: stockQty,
    reorderPoint: reorderPt,
    stockStatus: 'In Stock — Elk Grove Hub',
    badges: payload.smartSnacks
      ? ['100% Fruit Juice', 'USDA Smart Snacks']
      : ['Elk Grove Hub Stock'],
    quickSpecs: [
      { label: 'Pack Unit', value: unitLabel },
      { label: 'SKU', value: cleanSku },
      { label: 'Reorder At', value: `${reorderPt}` },
    ],
    specs: [
      { label: 'SKU', value: cleanSku },
      { label: 'Unit', value: unitLabel },
      { label: 'Warehouse Hub', value: 'Elk Grove, CA' },
    ],
    bulkTiers: [
      { minQty: 1, maxQty: 4, discountPct: 0, label: `1–4 ${unitPlural}` },
      { minQty: 5, maxQty: null, discountPct: 6, label: `5+ ${unitPlural} (Save 6%)` },
    ],
    isActive: true,
  };

  state.products.push(newProduct);

  if (stockQty > 0) {
    state.movements.unshift({
      id: `mov-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      productId: id,
      sku: cleanSku,
      productName: newProduct.name,
      delta: stockQty,
      quantityAfter: stockQty,
      reason: 'warehouse_restock',
      reference: 'OPENING-STOCK',
      destination: 'Elk Grove Warehouse',
      notes: 'Initial catalog item added in Operations Portal',
      createdAt: new Date().toISOString(),
    });
  }

  writeState(state);
  return newProduct;
}

export function resetDemoDb() {
  const seed = buildInitialSeedState();
  writeState(seed);
  return seed;
}
