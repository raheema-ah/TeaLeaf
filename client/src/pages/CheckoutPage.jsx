import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CreditCard, ShieldCheck, ShoppingBag } from 'lucide-react';
import api, { formatINR, resolveImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useConfig } from '../context/ConfigContext';
import { useToast } from '../context/ToastContext';
import EmptyState from '../components/EmptyState';
import SEO from '../components/SEO';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export default function CheckoutPage() {
  const { cart, syncCart } = useCart();
  const { user } = useAuth();
  const { config } = useConfig();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setShipping((prev) => ({
        name: prev.name || user.defaultAddress?.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.defaultAddress?.phone || user.phone || '',
        address: prev.address || user.defaultAddress?.addressLine || '',
        city: prev.city || user.defaultAddress?.city || '',
        state: prev.state || user.defaultAddress?.state || '',
        pincode: prev.pincode || user.defaultAddress?.pincode || '',
      }));
    }
  }, [user]);

  if (!cart.items.length) {
    return (
      <div className="container-lux py-20">
        <SEO title="Checkout" />
        <EmptyState
          icon={ShoppingBag}
          title="Nothing to check out yet"
          description="Add your favourite tea or coffee blends to your bag before checking out."
          actionLabel="Explore Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(shipping.pincode.trim())) {
      showToast('Please enter a valid 6-digit PIN code.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        items: cart.items.map((i) => ({
          productId: i.product._id,
          weight: i.weight,
          quantity: i.quantity,
        })),
        shippingAddress: shipping,
        paymentMethod,
        notes,
      };

      const { data } = await api.post('/orders', payload);

      if (paymentMethod === 'COD') {
        await syncCart();
        showToast('Order placed successfully!');
        navigate(`/orders/${data.order._id}`, { replace: true });
        return;
      }

      // Online payment via Razorpay (strictly verified on backend)
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !data.razorpay?.orderId) {
        showToast(
          'Unable to load Razorpay checkout SDK. Your order remains unpaid in order history.',
          'error'
        );
        navigate(`/orders/${data.order._id}`);
        return;
      }

      const options = {
        key: data.razorpay.keyId,
        amount: data.razorpay.amount,
        currency: data.razorpay.currency,
        name: 'TeaLeaf',
        description: `Order ${data.order.orderNumber}`,
        order_id: data.razorpay.orderId,
        prefill: {
          name: shipping.name,
          email: shipping.email,
          contact: shipping.phone,
        },
        theme: { color: '#244B35' },
        handler: async (response) => {
          try {
            const verifyRes = await api.post(`/orders/${data.order._id}/verify-payment`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await syncCart();
            showToast(verifyRes.data.message);
            navigate(`/orders/${data.order._id}`, { replace: true });
          } catch (err) {
            showToast(err.message, 'error');
            navigate(`/orders/${data.order._id}`);
          }
        },
        modal: {
          ondismiss: () => {
            showToast('Payment window closed. Order payment is still pending.', 'info');
            navigate(`/orders/${data.order._id}`);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        showToast(
          resp.error?.description || 'Payment failed. Please try again.',
          'error'
        );
      });
      rzp.open();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO title="Checkout" />
      <div className="container-lux py-12 sm:py-16">
        <div className="mb-8">
          <Link
            to="/cart"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-forest hover:text-gold dark:text-gold-200"
          >
            ← Back to Bag
          </Link>
          <h1 className="mt-3 font-serif text-4xl font-medium text-forest sm:text-5xl dark:text-cream">
            Checkout
          </h1>
        </div>

        <form onSubmit={handleCheckout} className="grid gap-8 lg:grid-cols-12">
          {/* Shipping + Payment */}
          <div className="space-y-6 lg:col-span-7">
            <div className="card-surface p-6 sm:p-8">
              <h2 className="font-serif text-3xl font-medium text-forest dark:text-cream">
                Delivery Details
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                    Full Name *
                  </label>
                  <input
                    required
                    value={shipping.name}
                    onChange={(e) => setShipping({ ...shipping, name: e.target.value })}
                    className="input-lux"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={shipping.email}
                    onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                    className="input-lux"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={shipping.phone}
                    onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="input-lux"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                    Street Address *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={shipping.address}
                    onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                    placeholder="House/flat no., street, landmark"
                    className="input-lux"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                    City *
                  </label>
                  <input
                    required
                    value={shipping.city}
                    onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                    className="input-lux"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                    State *
                  </label>
                  <input
                    required
                    value={shipping.state}
                    onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                    className="input-lux"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                    PIN Code *
                  </label>
                  <input
                    required
                    maxLength={6}
                    value={shipping.pincode}
                    onChange={(e) =>
                      setShipping({ ...shipping, pincode: e.target.value.replace(/\D/g, '') })
                    }
                    placeholder="6-digit PIN"
                    className="input-lux"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                    Order Notes (optional)
                  </label>
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Gift message or delivery hint"
                    className="input-lux"
                  />
                </div>
              </div>
            </div>

            <div className="card-surface p-6 sm:p-8">
              <h2 className="font-serif text-3xl font-medium text-forest dark:text-cream">
                Payment Method
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                    paymentMethod === 'COD'
                      ? 'border-forest bg-forest/5 dark:border-gold dark:bg-gold/10'
                      : 'border-espresso/15 dark:border-cream/15'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'COD'}
                    onChange={() => setPaymentMethod('COD')}
                    className="mt-1 accent-[#244B35]"
                  />
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold">
                      <Banknote className="h-4 w-4 text-forest dark:text-gold" />
                      Cash on Delivery
                    </p>
                    <p className="mt-1 text-xs text-espresso/65 dark:text-cream/65">
                      Pay when your order arrives at your doorstep.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                    paymentMethod === 'RAZORPAY'
                      ? 'border-forest bg-forest/5 dark:border-gold dark:bg-gold/10'
                      : 'border-espresso/15 dark:border-cream/15'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'RAZORPAY'}
                    onChange={() => setPaymentMethod('RAZORPAY')}
                    className="mt-1 accent-[#244B35]"
                  />
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold">
                      <CreditCard className="h-4 w-4 text-forest dark:text-gold" />
                      Razorpay Online (Test Mode)
                    </p>
                    <p className="mt-1 text-xs text-espresso/65 dark:text-cream/65">
                      {config.razorpayConfigured
                        ? 'UPI, Cards, NetBanking — verified securely on server.'
                        : 'Requires Razorpay test keys configured in server/.env.'}
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Summary */}
          <aside className="lg:col-span-5">
            <div className="card-surface sticky top-28 p-6 sm:p-8">
              <h2 className="font-serif text-3xl font-medium text-forest dark:text-cream">
                Order Summary
              </h2>
              <div className="mt-5 max-h-72 space-y-3 overflow-y-auto pr-1">
                {cart.items.map((item) => (
                  <div key={item._id} className="flex items-center gap-3 text-sm">
                    <img
                      src={resolveImageUrl(item.product.image)}
                      alt={item.product.name}
                      className="h-14 w-14 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-espresso dark:text-cream">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-espresso/60 dark:text-cream/60">
                        {item.weight} × {item.quantity}
                      </p>
                    </div>
                    <p className="font-semibold text-forest dark:text-gold">
                      {formatINR(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-2.5 border-y border-espresso/10 py-4 text-sm dark:border-cream/10">
                <div className="flex justify-between">
                  <span className="text-espresso/70 dark:text-cream/70">Subtotal</span>
                  <span>{formatINR(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-espresso/70 dark:text-cream/70">Shipping</span>
                  <span>
                    {cart.shippingCharge === 0 ? 'Free' : formatINR(cart.shippingCharge)}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between text-lg font-semibold">
                <span>Total Payable</span>
                <span className="text-2xl text-forest dark:text-gold">
                  {formatINR(cart.total)}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary mt-6 h-12 w-full"
              >
                {submitting
                  ? 'Placing Order...'
                  : paymentMethod === 'COD'
                  ? 'Place Order (COD)'
                  : 'Proceed to Razorpay Payment'}
              </button>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-espresso/55 dark:text-cream/55">
                <ShieldCheck className="h-3.5 w-3.5 text-forest dark:text-gold" />
                Totals &amp; stock validated securely on the backend.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </>
  );
}
