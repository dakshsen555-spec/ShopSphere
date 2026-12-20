import express from 'express';
import Stripe from 'stripe';
import { protect } from '../middleware/auth.js';

const router = express.Router();

function getStripeClient() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key === 'sk_test_placeholder') return null;
  return new Stripe(key);
}

router.post('/create-intent', protect, async (req, res) => {
  try {
    const { amount } = req.body;
    const stripe = getStripeClient();

    if (!stripe) {
      return res.json({
        mode: 'sandbox',
        clientSecret: `pi_sandbox_${Date.now()}_secret`,
        sessionId: `cs_sandbox_${Date.now()}`
      });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(Number(amount) * 100),
      currency: 'inr',
      automatic_payment_methods: { enabled: true },
      metadata: { userId: req.user._id.toString() }
    });

    res.json({
      mode: 'stripe',
      clientSecret: paymentIntent.client_secret,
      sessionId: paymentIntent.id
    });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Payment initialization failed' });
  }
});

export default router;
