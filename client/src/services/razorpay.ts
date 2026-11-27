import { getCsrfToken } from './api.js';

export interface RazorpayCheckoutParams {
  amountInInr: number;
  orderRef: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  preferredMethod?: 'upi' | 'card';
}

export interface RazorpaySuccessResult {
  paymentId: string;
  orderId?: string;
  signature?: string;
  mode: string;
}

const FALLBACK_TEST_KEY = 'rzp_test_U2B4cACHABpkpQ';

function ensureRazorpayLoaded(): Promise<any> {
  return new Promise((resolve, reject) => {
    const win = window as any;
    if (win.Razorpay) {
      resolve(win.Razorpay);
      return;
    }

    const existing = document.querySelector('script[src*="checkout.razorpay.com"]');
    const script = existing || document.createElement('script');
    if (!existing) {
      (script as HTMLScriptElement).src = 'https://checkout.razorpay.com/v1/checkout.js';
      (script as HTMLScriptElement).async = true;
      document.body.appendChild(script);
    }

    const timeout = window.setTimeout(() => {
      reject(new Error('Razorpay Checkout script failed to load. Check internet connection.'));
    }, 10000);

    script.addEventListener('load', () => {
      window.clearTimeout(timeout);
      if ((window as any).Razorpay) {
        resolve((window as any).Razorpay);
      } else {
        reject(new Error('Razorpay SDK unavailable.'));
      }
    });

    script.addEventListener('error', () => {
      window.clearTimeout(timeout);
      reject(new Error('Could not load Razorpay Checkout script.'));
    });
  });
}

export async function openRazorpayCheckout(
  params: RazorpayCheckoutParams
): Promise<RazorpaySuccessResult> {
  const RazorpayCtor = await ensureRazorpayLoaded();

  // Fetch keyId + optional server-created Razorpay Order ID
  let keyId = FALLBACK_TEST_KEY;
  let rzpOrderId: string | null = null;
  let amountPaise = Math.max(100, Math.round(params.amountInInr * 100));

  try {
    const csrfToken = await getCsrfToken();
    const res = await fetch('/api/payments/razorpay/create-order', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': csrfToken
      },
      body: JSON.stringify({
        amountInInr: params.amountInInr,
        receipt: params.orderRef
      })
    });
    if (res.ok) {
      const data = await res.json();
      keyId = data.keyId || FALLBACK_TEST_KEY;
      rzpOrderId = data.orderId || null;
      amountPaise = data.amount || amountPaise;
    }
  } catch {
    // Fallback to client-side test key
  }

  return new Promise((resolve, reject) => {
    const options: Record<string, any> = {
      key: keyId,
      amount: amountPaise,
      currency: 'INR',
      name: 'Apollo Mediseba Pharmacy',
      description: `Order ${params.orderRef} • Medicines & Healthcare`,
      prefill: {
        name: params.customerName,
        email: params.customerEmail,
        contact: params.customerPhone.replace(/\s+/g, '')
      },
      notes: {
        orderRef: params.orderRef,
        preferredMethod: params.preferredMethod || 'upi'
      },
      theme: {
        color: '#F4C24A'
      },
      config:
        params.preferredMethod === 'upi'
          ? {
              display: {
                blocks: {
                  upi: {
                    name: 'Pay via UPI (Test Mode)',
                    instruments: [{ method: 'upi' }]
                  }
                },
                sequence: ['block.upi'],
                preferences: {
                  show_default_blocks: true
                }
              }
            }
          : undefined,
      handler: async (response: any) => {
        try {
          const csrfToken = await getCsrfToken();
          await fetch('/api/payments/razorpay/verify', {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
              'x-csrf-token': csrfToken
            },
            body: JSON.stringify(response)
          });
        } catch {
          // Non-blocking in test mode
        }

        resolve({
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id,
          signature: response.razorpay_signature,
          mode: rzpOrderId ? 'server-order' : 'client-test'
        });
      },
      modal: {
        ondismiss: () => {
          reject(new Error('Payment cancelled. Complete Razorpay payment to place your order.'));
        }
      }
    };

    if (rzpOrderId) {
      options.order_id = rzpOrderId;
    }

    const rzp = new RazorpayCtor(options);
    rzp.on('payment.failed', (resp: any) => {
      reject(
        new Error(resp?.error?.description || 'Razorpay payment failed. Please try again.')
      );
    });
    rzp.open();
  });
}
