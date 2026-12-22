import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, MapPin, CreditCard, XCircle } from 'lucide-react';
import api, { formatINR, resolveImageUrl } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import SEO from '../components/SEO';

const STATUS_STEPS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

export default function OrderDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = async () => {
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      const { data } = await api.put(`/orders/${order._id}/cancel`);
      setOrder(data.order);
      showToast(data.message);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <Loader />;
  if (error || !order) {
    return (
      <div className="container-lux py-20">
        <EmptyState
          title="Order unavailable"
          description={error || 'Unable to find that order.'}
          actionLabel="View My Orders"
          actionTo="/orders"
        />
      </div>
    );
  }

  const currentStep = STATUS_STEPS.indexOf(order.orderStatus);
  const canCancel = ['Pending', 'Confirmed'].includes(order.orderStatus);

  return (
    <>
      <SEO title={`Order ${order.orderNumber}`} />
      <div className="container-lux max-w-4xl py-12 sm:py-16">
        <Link
          to="/orders"
          className="text-xs font-semibold uppercase tracking-[0.14em] text-forest hover:text-gold dark:text-gold-200"
        >
          ← Back to Orders
        </Link>

        {/* Confirmation Header */}
        <div className="card-surface mt-5 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              {order.orderStatus === 'Cancelled' ? (
                <XCircle className="mt-1 h-7 w-7 text-red-600" />
              ) : (
                <CheckCircle2 className="mt-1 h-7 w-7 text-forest dark:text-gold" />
              )}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-600 dark:text-gold">
                  {order.orderStatus === 'Cancelled' ? 'Order Cancelled' : 'Order Details'}
                </p>
                <h1 className="mt-1 font-serif text-3xl font-medium text-forest sm:text-4xl dark:text-cream">
                  {order.orderNumber}
                </h1>
                <p className="mt-1 text-xs text-espresso/60 dark:text-cream/60">
                  Placed on{' '}
                  {new Date(order.createdAt).toLocaleString('en-IN', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </p>
              </div>
            </div>
            {canCancel && (
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="rounded-full border border-red-300 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-red-700 transition hover:bg-red-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-900/20"
              >
                {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            )}
          </div>

          {/* Progress bar */}
          {order.orderStatus !== 'Cancelled' && (
            <div className="mt-8 grid grid-cols-5 gap-2">
              {STATUS_STEPS.map((step, idx) => {
                const done = idx <= currentStep;
                return (
                  <div key={step} className="text-center">
                    <div
                      className={`mx-auto mb-2 h-2 rounded-full ${
                        done ? 'bg-forest dark:bg-gold' : 'bg-espresso/15 dark:bg-cream/15'
                      }`}
                    />
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-wider sm:text-xs ${
                        done
                          ? 'text-forest dark:text-gold'
                          : 'text-espresso/45 dark:text-cream/45'
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Address & Payment */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="card-surface p-6">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-medium text-forest dark:text-cream">
              <MapPin className="h-4 w-4 text-gold" /> Shipping Address
            </h2>
            <div className="mt-3 space-y-1 text-sm text-espresso/80 dark:text-cream/80">
              <p className="font-semibold">{order.shippingAddress.name}</p>
              <p>{order.shippingAddress.address}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state} –{' '}
                {order.shippingAddress.pincode}
              </p>
              <p>{order.shippingAddress.phone}</p>
              <p>{order.shippingAddress.email}</p>
            </div>
          </div>

          <div className="card-surface p-6">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-medium text-forest dark:text-cream">
              <CreditCard className="h-4 w-4 text-gold" /> Payment Summary
            </h2>
            <div className="mt-3 space-y-2 text-sm text-espresso/80 dark:text-cream/80">
              <div className="flex justify-between">
                <span>Method</span>
                <span className="font-medium">
                  {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Razorpay Online'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Payment Status</span>
                <span className="font-semibold text-forest dark:text-gold">
                  {order.paymentStatus}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span>{formatINR(order.itemsPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>
                  {order.shippingCharge === 0 ? 'Free' : formatINR(order.shippingCharge)}
                </span>
              </div>
              <div className="flex justify-between border-t border-espresso/10 pt-2 text-base font-semibold dark:border-cream/10">
                <span>Total</span>
                <span className="text-forest dark:text-gold">{formatINR(order.totalPrice)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="card-surface mt-6 p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-medium text-forest dark:text-cream">
            Items Ordered
          </h2>
          <div className="mt-4 divide-y divide-espresso/10 dark:divide-cream/10">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-4 py-4">
                <img
                  src={resolveImageUrl(item.image)}
                  alt={item.name}
                  className="h-16 w-16 rounded-xl object-cover"
                />
                <div className="flex-1">
                  <p className="font-medium text-espresso dark:text-cream">{item.name}</p>
                  <p className="text-xs text-espresso/60 dark:text-cream/60">
                    {item.weight} · Qty {item.quantity} × {formatINR(item.price)}
                  </p>
                </div>
                <p className="font-semibold text-forest dark:text-gold">
                  {formatINR(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
