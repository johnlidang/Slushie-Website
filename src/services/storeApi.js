import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
import { FALLBACK_PRODUCTS, setActiveProducts } from '../data/products.js';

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
    stockStatus: row.stock_status || 'In Stock — Elk Grove Hub',
    badges: Array.isArray(row.badges) ? row.badges : [],
    quickSpecs: Array.isArray(row.quick_specs) ? row.quick_specs : [],
    specs: Array.isArray(row.specs) ? row.specs : [],
    bulkTiers: Array.isArray(row.bulk_tiers) ? row.bulk_tiers : [],
  };
}

/**
 * Fetches active products & live stock counts from Supabase.
 * Falls back cleanly to local starter products if .env.local keys aren't configured yet.
 */
export async function fetchCatalogProducts() {
  if (!isSupabaseConfigured || !supabase) {
    setActiveProducts(FALLBACK_PRODUCTS);
    return {
      source: 'demo',
      products: FALLBACK_PRODUCTS,
      message: 'Local Demo Mode — paste Supabase keys in .env.local to sync live inventory & orders',
    };
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error) {
      throw error;
    }

    if (!data || data.length === 0) {
      setActiveProducts(FALLBACK_PRODUCTS);
      return {
        source: 'empty-db',
        products: FALLBACK_PRODUCTS,
        message: 'Supabase connected, but products table is empty — run supabase/schema.sql in SQL Editor',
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
    setActiveProducts(FALLBACK_PRODUCTS);
    return {
      source: 'error-fallback',
      products: FALLBACK_PRODUCTS,
      message: `Supabase error (${err?.message || 'check URL/keys & schema.sql'}) — showing fallback catalog`,
    };
  }
}

/**
 * Submits a school/district bulk order permanently to Supabase via the atomic
 * `submit_school_order` RPC (validates pricing, saves order + items, decrements stock).
 */
export async function submitSchoolOrder({
  schoolOrDistrict,
  contactName,
  contactEmail,
  poNumber,
  notes,
  cartSummary,
}) {
  if (!cartSummary || cartSummary.lineCount === 0) {
    throw new Error('Your order cart is empty.');
  }

  // Live Supabase persistence
  if (isSupabaseConfigured && supabase) {
    const itemsPayload = cartSummary.lines.map(({ product, quantity }) => ({
      productId: product.id,
      quantity,
    }));

    const { data, error } = await supabase.rpc('submit_school_order', {
      p_school_or_district: schoolOrDistrict || null,
      p_contact_name: contactName || null,
      p_contact_email: contactEmail || null,
      p_po_number: poNumber || null,
      p_notes: notes || null,
      p_items: itemsPayload,
    });

    if (error) {
      throw new Error(error.message || 'Could not save order to Supabase.');
    }

    // Refresh live stock counts immediately after order decrements inventory
    await fetchCatalogProducts();

    return {
      savedToDatabase: true,
      refId: data.refId,
      orderId: data.orderId,
      district: data.district,
      contactName: contactName?.trim() || '',
      contactEmail: contactEmail?.trim() || '',
      po: data.po,
      totalUnits: data.totalUnits,
      lineCount: data.lineCount,
      estimatedTotal: Number(data.estimatedTotal),
    };
  }

  // Local fallback preview before API keys are configured
  const randomRef = Math.floor(1000 + Math.random() * 9000);
  return {
    savedToDatabase: false,
    refId: `DEMO-EG-${randomRef}`,
    district: schoolOrDistrict?.trim() || 'Northern California School District Buyer',
    contactName: contactName?.trim() || '',
    contactEmail: contactEmail?.trim() || '',
    po: poNumber?.trim() || 'Pending District PO #',
    totalUnits: cartSummary.totalUnits,
    lineCount: cartSummary.lineCount,
    estimatedTotal: cartSummary.estimatedTotal,
  };
}
