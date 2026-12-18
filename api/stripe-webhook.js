import {
  getStripeClient,
  persistPaidStripeSession,
} from './_stripeSupabaseHelper.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const stripe = getStripeClient();
  const webhookSecret = (process.env.STRIPE_WEBHOOK_SECRET || '').trim();

  if (!stripe || !webhookSecret || webhookSecret.includes('YOUR_STRIPE')) {
    return res.status(500).json({ error: 'Stripe webhook secret not configured.' });
  }

  const sig = req.headers['stripe-signature'];
  if (!sig) {
    return res.status(400).json({ error: 'Missing stripe-signature header.' });
  }

  let event;
  try {
    const rawBody = await readRawBody(req);
    event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
  } catch (err) {
    console.error('[Stripe Webhook Signature Error]', err.message);
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  try {
    if (
      event.type === 'checkout.session.completed' ||
      event.type === 'checkout.session.async_payment_succeeded'
    ) {
      const session = event.data.object;
      if (session.payment_status === 'paid') {
        await persistPaidStripeSession(session);
      }
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error('[Stripe Webhook Handler Error]', err);
    return res.status(500).json({ error: err?.message || 'Webhook processing error' });
  }
}
