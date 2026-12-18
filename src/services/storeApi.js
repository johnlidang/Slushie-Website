import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
import { setActiveProducts, FALLBACK_PRODUCTS } from '../data/products.js';
import {
  getDemoProducts,
  getDemoOrders,
  getDemoMovements,
  placeDemoOrder,
  adjustDemoInventory,
  updateDemoOrderDispatch,
  createDemoProduct,
  resetDemoDb,
} from './demoDb.js';

function mapDbRowToProduct(row) {
  return {
    id: row.id,
    sku: row.sku,
    category: row.category,
    name: row.name,
    shortDesc: row.short_desc,
    image: row.image_url,
    unitLabel: row.unit_label || 'Case',
    unitPlural: row.unit_plural || 'Cases',
    basePrice: Number(row.base_price),
    smartSnacks: Boolean(row.smart_snacks),
    stockQuantity: Number.isFinite(Number(row.stock_quantity)) ? Number(row.stock_quantity) : 0,
    reorderPoint: Number.isFinite(Number(row.reorder_point)) ? Number(row.reorder_point) : 10,
    stockStatus: row.stock_status || 'In Stock — Elk Grove Hub',
    badges: Array.isArray(row.badges) ? row.badges : [],
    quickSpecs: Array.isArray(row.quick_specs) ? row.quick_specs : [],
    specs: Array.isArray(row.specs) ? row.specs : [],
    bulkTiers: Array.isArray(row.bulk_tiers) ? row.bulk_tiers : [],
    isActive: row.is_active !== false,
  };
}

function mapDbOrderRow(row) {
  return {
    id: row.id,
    orderRef: row.order_ref,
    schoolOrDistrict: row.school_or_district,
    contactName: row.contact_name,
    contactEmail: row.contact_email,
    contactPhone: row.contact_phone,
    poNumber: row.po_number,
    deliveryAddress: row.delivery_address,
    deliveryCity: row.delivery_city,
    deliveryZip: row.delivery_zip,
    deliveryZone: row.delivery_zone,
    requestedDeliveryDate: row.requested_delivery_date,
    paymentMethod: row.payment_method || 'purchase_order',
    paymentStatus: row.payment_status || 'unpaid_po',
    stripeSessionId: row.stripe_session_id,
    fulfillmentStatus: row.fulfillment_status || 'received',
    assignedDriver: row.assigned_driver || '',
    trackingNote: row.tracking_note || '',
    subtotal: Number(row.subtotal),
    bulkSavings: Number(row.bulk_savings || 0),
    deliveryFee: Number(row.delivery_fee || 0),
    estimatedTotal: Number(row.estimated_total),
    totalUnits: Number(row.total_units),
    notes: row.notes,
    createdAt: row.created_at,
    deliveredAt: row.delivered_at,
    items: (row.order_items || []).map((it) => ({
      productId: it.product_id,
      sku: it.sku,
      productName: it.product_name,
      unitLabel: it.unit_label,
      quantity: Number(it.quantity),
      baseUnitPrice: Number(it.base_unit_price),
      effectiveUnitPrice: Number(it.effective_unit_price),
      discountPct: Number(it.discount_pct || 0),
      lineTotal: Number(it.line_total),
    })),
  };
}

function mapDbMovementRow(row) {
  return {
    id: row.id,
    productId: row.product_id,
    sku: row.sku,
    productName: row.product_name,
    delta: Number(row.delta),
    quantityAfter: Number(row.quantity_after),
    reason: row.reason,
    reference: row.reference,
    destination: row.destination,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

/**
 * Fetches active products & live stock counts from Supabase (or synced Local Demo DB).
 */
export async function fetchCatalogProducts() {
  if (!isSupabaseConfigured || !supabase) {
    const demoProducts = getDemoProducts();
    setActiveProducts(demoProducts);
    return {
      source: 'demo',
      products: demoProducts,
      message: 'Local Demo Mode — synced with Inventory & Dispatch Portal (/admin.html)',
    };
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error) throw error;

    if (!data || data.length === 0) {
      const demoProducts = getDemoProducts();
      setActiveProducts(demoProducts);
      return {
        source: 'empty-db',
        products: demoProducts,
        message: 'Supabase connected, but products table is empty — run supabase/schema.sql',
      };
    }

    const mapped = data.map(mapDbRowToProduct);
    setActiveProducts(mapped);
    return {
      source: 'supabase',
      products: mapped,
      message: 'Live Supabase Inventory Connected',
    };
  } catch (err) {
    console.error('[Supabase] Failed to load products:', err);
    const demoProducts = getDemoProducts();
    setActiveProducts(demoProducts.length ? demoProducts : FALLBACK_PRODUCTS);
    return {
      source: 'error-fallback',
      products: demoProducts,
      message: `Supabase error (${err?.message || 'check keys & schema.sql'}) — using local fallback`,
    };
  }
}

/**
 * Submits a Net 30 District PO order to Supabase (or Local Demo DB).
 */
export async function submitPurchaseOrderOrder({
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
  notes,
  cartSummary,
}) {
  if (!cartSummary || cartSummary.lineCount === 0) {
    throw new Error('Your order cart is empty.');
  }

  const itemsPayload = cartSummary.lines.map(({ product, quantity }) => ({
    productId: product.id,
    quantity,
  }));

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('submit_school_order', {
      p_school_or_district: schoolOrDistrict || null,
      p_contact_name: contactName || null,
      p_contact_email: contactEmail || null,
      p_contact_phone: contactPhone || null,
      p_po_number: poNumber || null,
      p_delivery_address: deliveryAddress || null,
      p_delivery_city: deliveryCity || null,
      p_delivery_zip: deliveryZip || null,
      p_delivery_zone: deliveryZone || null,
      p_requested_delivery_date: requestedDeliveryDate || null,
      p_payment_method: 'purchase_order',
      p_payment_status: 'unpaid_po',
      p_stripe_session_id: null,
      p_stripe_payment_intent_id: null,
      p_notes: notes || null,
      p_items: itemsPayload,
    });

    if (error) {
      throw new Error(error.message || 'Could not save order to Supabase.');
    }

    await fetchCatalogProducts();

    return {
      savedToDatabase: true,
      orderId: data.orderId,
      refId: data.refId,
      district: data.district,
      contactName: contactName?.trim() || '',
      contactEmail: contactEmail?.trim() || '',
      po: data.po,
      paymentMethod: data.paymentMethod,
      paymentStatus: data.paymentStatus,
      deliveryAddress: data.deliveryAddress,
      deliveryCity: data.deliveryCity,
      deliveryZip: data.deliveryZip,
      deliveryZone: data.deliveryZone,
      totalUnits: data.totalUnits,
      lineCount: data.lineCount,
      estimatedTotal: Number(data.estimatedTotal),
    };
  }

  const demoResult = placeDemoOrder({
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
    paymentMethod: 'purchase_order',
    paymentStatus: 'unpaid_po',
    notes,
    items: itemsPayload,
  });

  await fetchCatalogProducts();
  return demoResult;
}

/**
 * Initiates a Stripe Checkout Session via /api/create-checkout-session.
 * Returns { mode: 'stripe', url } or { mode: 'demo', reason }.
 */
export async function startStripeCheckout({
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
  cartSummary,
}) {
  if (!cartSummary || cartSummary.lineCount === 0) {
    throw new Error('Your order cart is empty.');
  }

  const response = await fetch('/api/create-checkout-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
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
      items: cartSummary.lines.map(({ product, quantity }) => ({
        productId: product.id,
        quantity,
      })),
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Unable to start Stripe Checkout.');
  }

  return data;
}

/**
 * Simulates a paid Stripe Test Card order locally when STRIPE_SECRET_KEY isn't configured yet.
 * Writes to Supabase if configured (for end-to-end test), or Local Demo DB otherwise.
 */
export async function completeDemoStripePayment(payload) {
  const { cartSummary } = payload;
  if (!cartSummary || cartSummary.lineCount === 0) {
    throw new Error('Your order cart is empty.');
  }

  const itemsPayload = cartSummary.lines.map(({ product, quantity }) => ({
    productId: product.id,
    quantity,
  }));
  const fakeSessionId = `cs_test_sim_${Date.now()}`;

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('submit_school_order', {
      p_school_or_district: payload.schoolOrDistrict || null,
      p_contact_name: payload.contactName || null,
      p_contact_email: payload.contactEmail || null,
      p_contact_phone: payload.contactPhone || null,
      p_po_number: payload.poNumber || null,
      p_delivery_address: payload.deliveryAddress || null,
      p_delivery_city: payload.deliveryCity || null,
      p_delivery_zip: payload.deliveryZip || null,
      p_delivery_zone: payload.deliveryZone || null,
      p_requested_delivery_date: payload.requestedDeliveryDate || null,
      p_payment_method: 'stripe_card',
      p_payment_status: 'paid',
      p_stripe_session_id: fakeSessionId,
      p_stripe_payment_intent_id: `pi_sim_${Date.now()}`,
      p_notes: 'Simulated Stripe Test Card Order',
      p_items: itemsPayload,
    });

    if (error) throw new Error(error.message || 'Could not save test Stripe order.');
    await fetchCatalogProducts();

    return {
      savedToDatabase: true,
      orderId: data.orderId,
      refId: data.refId,
      district: data.district,
      contactName: payload.contactName?.trim() || '',
      contactEmail: payload.contactEmail?.trim() || '',
      po: 'Paid via Stripe (Simulated)',
      paymentMethod: data.paymentMethod,
      paymentStatus: data.paymentStatus,
      deliveryAddress: data.deliveryAddress,
      deliveryCity: data.deliveryCity,
      deliveryZip: data.deliveryZip,
      deliveryZone: data.deliveryZone,
      totalUnits: data.totalUnits,
      lineCount: data.lineCount,
      estimatedTotal: Number(data.estimatedTotal),
    };
  }

  const demoResult = placeDemoOrder({
    ...payload,
    paymentMethod: 'stripe_card',
    paymentStatus: 'paid',
    stripeSessionId: fakeSessionId,
    notes: 'Paid via Stripe Test Simulation',
    items: itemsPayload,
  });

  await fetchCatalogProducts();
  return demoResult;
}

/**
 * Verifies a completed Stripe Checkout return session (?checkout=success&session_id=...).
 */
export async function verifyStripeReturnSession(sessionId) {
  const response = await fetch(
    `/api/verify-checkout-session?session_id=${encodeURIComponent(sessionId)}`
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Could not verify Stripe payment.');
  }
  await fetchCatalogProducts();
  return data;
}

// ============================================================================
// STAFF OPERATIONS PORTAL API (/admin.html)
// ============================================================================

export async function getStaffSession() {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'demo', user: { email: 'demo-staff@tropicbeveragedistributors.example' } };
  }

  const { data, error } = await supabase.auth.getSession();
  if (error) {
    return { mode: 'supabase', user: null, error: error.message };
  }
  return { mode: 'supabase', user: data?.session?.user || null };
}

export async function signInStaff(email, password) {
  if (!isSupabaseConfigured || !supabase) {
    return { user: { email: 'demo-staff@tropicbeveragedistributors.example' } };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw new Error(error.message || 'Sign-in failed.');
  return { user: data.user };
}

export async function signOutStaff() {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.auth.signOut();
}

export async function fetchAdminOrders() {
  if (!isSupabaseConfigured || !supabase) {
    return getDemoOrders();
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message || 'Failed to load orders.');
  return (data || []).map(mapDbOrderRow);
}

export async function fetchInventoryMovements() {
  if (!isSupabaseConfigured || !supabase) {
    return getDemoMovements();
  }

  const { data, error } = await supabase
    .from('inventory_movements')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) throw new Error(error.message || 'Failed to load stock movement ledger.');
  return (data || []).map(mapDbMovementRow);
}

export async function adjustInventory({ productId, delta, reason, reference, notes }) {
  if (!isSupabaseConfigured || !supabase) {
    const res = adjustDemoInventory({ productId, delta, reason, reference, notes });
    await fetchCatalogProducts();
    return res;
  }

  const { data, error } = await supabase.rpc('admin_adjust_inventory', {
    p_product_id: productId,
    p_delta: Math.trunc(Number(delta)),
    p_reason: reason || 'warehouse_restock',
    p_reference: reference || null,
    p_notes: notes || null,
  });

  if (error) throw new Error(error.message || 'Failed to adjust inventory.');
  await fetchCatalogProducts();
  return data;
}

export async function updateOrderDispatch({
  orderId,
  fulfillmentStatus,
  paymentStatus,
  assignedDriver,
  trackingNote,
}) {
  if (!isSupabaseConfigured || !supabase) {
    const updated = updateDemoOrderDispatch({
      orderId,
      fulfillmentStatus,
      paymentStatus,
      assignedDriver,
      trackingNote,
    });
    await fetchCatalogProducts();
    return updated;
  }

  const { data, error } = await supabase.rpc('admin_update_order_dispatch', {
    p_order_id: orderId,
    p_fulfillment_status: fulfillmentStatus,
    p_payment_status: paymentStatus || null,
    p_assigned_driver: assignedDriver || null,
    p_tracking_note: trackingNote || null,
  });

  if (error) throw new Error(error.message || 'Failed to update order dispatch.');
  await fetchCatalogProducts();
  return data;
}

export async function createCatalogProduct(payload) {
  if (!isSupabaseConfigured || !supabase) {
    const created = createDemoProduct(payload);
    await fetchCatalogProducts();
    return created;
  }

  const cleanSku = payload.sku.trim().toUpperCase();
  const id = `prod-${Date.now()}`;
  const unitLabel = payload.unitLabel?.trim() || 'Case';
  const unitPlural = payload.unitPlural?.trim() || `${unitLabel}s`;
  const stockQty = Math.max(0, Math.floor(Number(payload.stockQuantity) || 0));
  const reorderPt = Math.max(0, Math.floor(Number(payload.reorderPoint) || 10));

  const imageMap = {
    concentrates: '/images/concentrate-mango.jpg',
    machines: '/images/machine-double.jpg',
    supplies: '/images/supplies-cups.jpg',
  };

  const { data, error } = await supabase.rpc('admin_create_product', {
    p_id: id,
    p_sku: cleanSku,
    p_category: payload.category,
    p_name: payload.name.trim(),
    p_short_desc: payload.shortDesc.trim(),
    p_image_url: imageMap[payload.category] || '/images/concentrate-blue-raspberry.jpg',
    p_unit_label: unitLabel,
    p_unit_plural: unitPlural,
    p_base_price: Math.round(Number(payload.basePrice) * 100) / 100,
    p_smart_snacks: Boolean(payload.smartSnacks),
    p_stock_quantity: stockQty,
    p_reorder_point: reorderPt,
    p_badges: payload.smartSnacks
      ? ['100% Fruit Juice', 'USDA Smart Snacks']
      : ['Elk Grove Hub Stock'],
    p_quick_specs: [
      { label: 'Pack Unit', value: unitLabel },
      { label: 'SKU', value: cleanSku },
      { label: 'Reorder At', value: String(reorderPt) },
    ],
    p_specs: [
      { label: 'SKU', value: cleanSku },
      { label: 'Unit', value: unitLabel },
      { label: 'Warehouse Hub', value: 'Elk Grove, CA' },
    ],
    p_bulk_tiers: [
      { minQty: 1, maxQty: 4, discountPct: 0, label: `1–4 ${unitPlural}` },
      { minQty: 5, maxQty: null, discountPct: 6, label: `5+ ${unitPlural} (Save 6%)` },
    ],
  });

  if (error) throw new Error(error.message || 'Failed to create product.');
  await fetchCatalogProducts();
  return data;
}

export function resetLocalDemoData() {
  return resetDemoDb();
}
