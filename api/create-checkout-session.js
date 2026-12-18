import {
  getStripeClient,
  loadServerCatalogProducts,
  buildStripeLineItems,
} from './_stripeSupabaseHelper.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const stripe = getStripeClient();
    if (!stripe) {
      return res.status(200).json({
        mode: 'demo',
        reason:
          'STRIPE_SECRET_KEY is not configured yet in .env.local or Vercel Environment Variables.',
      });
    }

    const {
      items = [],
      schoolOrDistrict = '',
      contactName = '',
      contactEmail = '',
      contactPhone = '',
      poNumber = '',
      deliveryAddress = '',
      deliveryCity = '',
      deliveryZip = '',
      deliveryZone = '',
      requestedDeliveryDate = '',
    } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Your order cart is empty.' });
    }

    const catalog = await loadServerCatalogProducts();
    const { lineItems, compactItems } = buildStripeLineItems(items, catalog);

    const proto = req.headers['x-forwarded-proto'] || 'http';
    const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:5173';
    const origin = req.headers.origin || `${proto}://${host}`;

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card', 'us_bank_account'],
      customer_email: contactEmail?.trim() || undefined,
      line_items: lineItems,
      success_url: `${origin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?checkout=cancelled`,
      metadata: {
        schoolOrDistrict: String(schoolOrDistrict || '').slice(0, 200),
        contactName: String(contactName || '').slice(0, 120),
        contactEmail: String(contactEmail || '').slice(0, 160),
        contactPhone: String(contactPhone || '').slice(0, 60),
        poNumber: String(poNumber || '').slice(0, 80),
        deliveryAddress: String(deliveryAddress || '').slice(0, 200),
        deliveryCity: String(deliveryCity || '').slice(0, 100),
        deliveryZip: String(deliveryZip || '').slice(0, 20),
        deliveryZone: String(deliveryZone || '').slice(0, 100),
        requestedDeliveryDate: String(requestedDeliveryDate || '').slice(0, 40),
        items: JSON.stringify(compactItems).slice(0, 490),
      },
    });

    return res.status(200).json({
      mode: 'stripe',
      url: session.url,
      sessionId: session.id,
    });
  } catch (err) {
    console.error('[Stripe Checkout Error]', err);
    return res.status(400).json({
      error: err?.message || 'Unable to start Stripe Checkout session.',
    });
  }
}
