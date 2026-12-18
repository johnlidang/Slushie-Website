import {
  getStripeClient,
  persistPaidStripeSession,
} from './_stripeSupabaseHelper.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const stripe = getStripeClient();
    if (!stripe) {
      return res.status(400).json({
        error: 'STRIPE_SECRET_KEY is not configured on the server.',
      });
    }

    const sessionId = (req.query?.session_id || req.body?.session_id || '').trim();
    if (!sessionId) {
      return res.status(400).json({ error: 'Missing session_id parameter.' });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Stripe Checkout session not found.' });
    }

    if (session.payment_status !== 'paid') {
      return res.status(402).json({
        error: `Payment status is "${session.payment_status}". Order was not finalized.`,
      });
    }

    const confirmation = await persistPaidStripeSession(session);
    return res.status(200).json(confirmation);
  } catch (err) {
    console.error('[Verify Checkout Error]', err);
    return res.status(400).json({
      error: err?.message || 'Unable to verify Stripe payment session.',
    });
  }
}
