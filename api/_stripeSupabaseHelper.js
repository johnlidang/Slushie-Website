import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import {
  FALLBACK_PRODUCTS,
  getEffectiveUnitPrice,
} from '../src/data/products.js';

export function isValidSecret(value, placeholderFragment) {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (placeholderFragment && trimmed.includes(placeholderFragment)) return false;
  return true;
}

export function getStripeClient() {
  const secretKey = (process.env.STRIPE_SECRET_KEY || '').trim();
  if (!isValidSecret(secretKey, 'YOUR_STRIPE') && !secretKey.startsWith('sk_')) {
    return null;
  }
  if (!secretKey.startsWith('sk_') || secretKey.includes('YOUR_STRIPE')) {
    return null;
  }
  return new Stripe(secretKey);
}

export function getServerSupabaseClient() {
  const url = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const anonKey = (process.env.VITE_SUPABASE_ANON_KEY || '').trim();

  if (!url || url.includes('YOUR-PROJECT-ID') || !/^https:\/\/[a-z0-9-]+\.supabase\.co/i.test(url)) {
    return null;
  }

  const key =
    serviceRoleKey && !serviceRoleKey.includes('YOUR-SUPABASE')
      ? serviceRoleKey
      : anonKey && !anonKey.includes('YOUR-PUBLISHABLE')
        ? anonKey
        : null;

  if (!key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function loadServerCatalogProducts() {
  const supabase = getServerSupabaseClient();
  if (!supabase) {
    return FALLBACK_PRODUCTS;
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('id, sku, name, unit_label, unit_plural, base_price, stock_quantity, bulk_tiers, is_active')
      .eq('is_active', true);

    if (error || !data || data.length === 0) {
      return FALLBACK_PRODUCTS;
    }

    return data.map((row) => ({
      id: row.id,
      sku: row.sku,
      name: row.name,
      unitLabel: row.unit_label || 'Case',
      unitPlural: row.unit_plural || 'Cases',
      basePrice: Number(row.base_price),
      stockQuantity: Number(row.stock_quantity),
      bulkTiers: Array.isArray(row.bulk_tiers) ? row.bulk_tiers : [],
    }));
  } catch {
    return FALLBACK_PRODUCTS;
  }
}

export function buildStripeLineItems(items, catalog) {
  let subtotal = 0;
  let totalUnits = 0;
  const lineItems = [];
  const compactItems = [];

  for (const entry of items) {
    const qty = Math.floor(Number(entry.quantity) || 0);
    if (qty <= 0 || qty > 999) {
      throw new Error('Invalid item quantity.');
    }

    const product = catalog.find((p) => p.id === entry.productId);
    if (!product) {
      throw new Error(`Product ${entry.productId} not found.`);
    }
    if (Number.isFinite(product.stockQuantity) && product.stockQuantity < qty) {
      throw new Error(`Only ${product.stockQuantity} ${product.unitPlural.toLowerCase()} left in stock for ${product.name}.`);
    }

    const unitPrice = getEffectiveUnitPrice(product, qty);
    const unitAmountCents = Math.round(unitPrice * 100);
    subtotal += unitPrice * qty;
    totalUnits += qty;

    compactItems.push({ p: product.id, q: qty });
    lineItems.push({
      price_data: {
        currency: 'usd',
        unit_amount: unitAmountCents,
        product_data: {
          name: product.name,
          description: `SKU: ${product.sku} • ${product.unitLabel}`,
        },
      },
      quantity: qty,
    });
  }

  subtotal = Math.round(subtotal * 100) / 100;
  const deliveryFee = subtotal >= 500 ? 0 : 45;
  if (deliveryFee > 0) {
    lineItems.push({
      price_data: {
        currency: 'usd',
        unit_amount: deliveryFee * 100,
        product_data: {
          name: 'Elk Grove / Northern California Route Delivery',
          description: 'Flat regional delivery (Free on orders $500+)',
        },
      },
      quantity: 1,
    });
  }

  return { lineItems, compactItems, subtotal, deliveryFee, totalUnits };
}

export async function persistPaidStripeSession(session) {
  const meta = session.metadata || {};
  let parsedItems = [];
  try {
    const compact = JSON.parse(meta.items || '[]');
    parsedItems = compact.map((entry) => ({
      productId: entry.p,
      quantity: Number(entry.q),
    }));
  } catch {
    parsedItems = [];
  }

  const supabase = getServerSupabaseClient();
  if (!supabase || parsedItems.length === 0) {
    return {
      savedToDatabase: false,
      refId: `TBD-STR-${String(session.id || '').slice(-6).toUpperCase()}`,
      district: meta.schoolOrDistrict || 'Northern California School Buyer',
      contactName: meta.contactName || '',
      contactEmail: meta.contactEmail || session.customer_details?.email || '',
      po: meta.poNumber || 'Paid via Stripe',
      paymentMethod: 'stripe_card',
      paymentStatus: 'paid',
      deliveryAddress: meta.deliveryAddress || '',
      deliveryCity: meta.deliveryCity || '',
      deliveryZip: meta.deliveryZip || '',
      deliveryZone: meta.deliveryZone || '',
      totalUnits: parsedItems.reduce((sum, i) => sum + i.quantity, 0),
      lineCount: parsedItems.length,
      estimatedTotal: Math.round((Number(session.amount_total || 0) / 100) * 100) / 100,
    };
  }

  const { data, error } = await supabase.rpc('submit_school_order', {
    p_school_or_district: meta.schoolOrDistrict || null,
    p_contact_name: meta.contactName || session.customer_details?.name || null,
    p_contact_email: meta.contactEmail || session.customer_details?.email || null,
    p_contact_phone: meta.contactPhone || null,
    p_po_number: meta.poNumber || null,
    p_delivery_address: meta.deliveryAddress || null,
    p_delivery_city: meta.deliveryCity || null,
    p_delivery_zip: meta.deliveryZip || null,
    p_delivery_zone: meta.deliveryZone || null,
    p_requested_delivery_date: meta.requestedDeliveryDate || null,
    p_payment_method: 'stripe_card',
    p_payment_status: 'paid',
    p_stripe_session_id: session.id,
    p_stripe_payment_intent_id:
      typeof session.payment_intent === 'string'
        ? session.payment_intent
        : session.payment_intent?.id || null,
    p_notes: 'Paid online via Stripe Checkout',
    p_items: parsedItems,
  });

  if (error) {
    throw new Error(error.message || 'Failed to record paid Stripe order in Supabase.');
  }

  return {
    savedToDatabase: true,
    orderId: data.orderId,
    refId: data.refId,
    district: data.district,
    contactName: meta.contactName || session.customer_details?.name || '',
    contactEmail: meta.contactEmail || session.customer_details?.email || '',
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
