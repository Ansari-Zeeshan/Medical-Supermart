import express from 'express';
import crypto from 'crypto';

const router = express.Router();

const DEFAULT_RAZORPAY_KEY_ID = 'rzp_test_U2B4cACHABpkpQ';

// POST /api/payments/razorpay/create-order
router.post('/razorpay/create-order', async (req, res) => {
  const { amountInInr, receipt } = req.body || {};
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || DEFAULT_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  const amountPaise = Math.max(100, Math.round(Number(amountInInr || 0) * 100));

  // If RAZORPAY_KEY_SECRET is configured, create a signed Razorpay Order server-side
  if (keySecret) {
    try {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${auth}`
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: receipt || `med_${Date.now()}`,
          payment_capture: 1
        })
      });

      if (rzpRes.ok) {
        const order: any = await rzpRes.json();
        return res.json({
          keyId,
          orderId: order.id,
          amount: order.amount,
          currency: order.currency,
          mode: 'server-order'
        });
      }
    } catch {
      // Fall back to client test-mode checkout if Razorpay Orders API is unreachable
    }
  }

  // Client Test Mode (uses rzp_test_* Key ID directly with Razorpay Checkout.js)
  return res.json({
    keyId,
    orderId: null,
    amount: amountPaise,
    currency: 'INR',
    mode: 'client-test'
  });
});

// POST /api/payments/razorpay/verify
router.post('/razorpay/verify', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  if (!razorpay_payment_id) {
    return res.status(400).json({ verified: false, message: 'Missing razorpay_payment_id.' });
  }

  if (keySecret && razorpay_order_id && razorpay_signature) {
    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature) {
      return res.status(400).json({ verified: false, message: 'Invalid Razorpay signature.' });
    }
    return res.json({ verified: true, mode: 'signature-verified', paymentId: razorpay_payment_id });
  }

  return res.json({ verified: true, mode: 'test-mode', paymentId: razorpay_payment_id });
});

export default router;
