import { useEffect, useState } from 'react';
import api, { formatINR } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';
import SEO from '../components/SEO';

const STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
const PAYMENT_STATUSES = ['Pending', 'Paid', 'Failed', 'Refunded'];

export default function AdminOrders() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const loadOrders = async (status = filterStatus) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/orders${status ? `?status=${status}` : ''}`);
      setOrders(data.orders || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders(filterStatus);
  }, [filterStatus]);

  const handleUpdate = async (orderId, updates) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, updates);
      showToast('Order updated.');
      await loadOrders();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <>
      <SEO title="Manage Orders" />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-4xl font-medium text-forest dark:text-cream">
              Order Management
            </h1>
            <p className="mt-1 text-sm text-espresso/65 dark:text-cream/70">
              Review customer details, update fulfillment statuses, and monitor payments.
            </p>
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-xl border border-espresso/15 bg-white px-4 py-2.5 text-sm dark:border-cream/20 dark:bg-forest-900"
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <Loader />
        ) : orders.length === 0 ? (
          <div className="card-surface p-10 text-center text-sm text-espresso/65">
            No orders match the current filter.
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="card-surface p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-espresso/10 pb-4 dark:border-cream/10">
                  <div>
                    <p className="font-serif text-2xl font-medium text-forest dark:text-cream">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-espresso/60 dark:text-cream/60">
                      {order.shippingAddress.name} · {order.shippingAddress.phone} ·{' '}
                      {order.shippingAddress.city}, {order.shippingAddress.state} ({order.shippingAddress.pincode})
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-semibold text-forest dark:text-gold">
                      {formatINR(order.totalPrice)}
                    </p>
                    <p className="text-xs text-espresso/60 dark:text-cream/60">
                      {order.paymentMethod}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1 text-xs text-espresso/75 dark:text-cream/75">
                    {order.items.map((item, i) => (
                      <p key={i}>
                        {item.name} ({item.weight}) × {item.quantity} — {formatINR(item.price * item.quantity)}
                      </p>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="text-xs">
                      <span className="mr-1.5 text-espresso/60 dark:text-cream/60">Order:</span>
                      <select
                        value={order.orderStatus}
                        onChange={(e) => handleUpdate(order._id, { orderStatus: e.target.value })}
                        className="rounded-lg border border-espresso/15 bg-cream/60 px-2.5 py-1.5 text-xs font-semibold dark:border-cream/20 dark:bg-forest-800"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                    <label className="text-xs">
                      <span className="mr-1.5 text-espresso/60 dark:text-cream/60">Payment:</span>
                      <select
                        value={order.paymentStatus}
                        onChange={(e) => handleUpdate(order._id, { paymentStatus: e.target.value })}
                        className="rounded-lg border border-espresso/15 bg-cream/60 px-2.5 py-1.5 text-xs font-semibold dark:border-cream/20 dark:bg-forest-800"
                      >
                        {PAYMENT_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
