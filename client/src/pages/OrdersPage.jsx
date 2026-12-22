import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import api, { formatINR, resolveImageUrl } from '../services/api';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import SEO from '../components/SEO';

const STATUS_BADGE = {
  Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  Confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  Processing: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  Shipped: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  Delivered: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  Cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my-orders')
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SEO title="My Orders" />
      <div className="container-lux py-12 sm:py-16">
        <h1 className="font-serif text-4xl font-medium text-forest sm:text-5xl dark:text-cream">
          Order History
        </h1>
        <p className="mt-2 text-sm text-espresso/65 dark:text-cream/70">
          Track current deliveries and review your past TeaLeaf orders.
        </p>

        <div className="mt-8">
          {loading ? (
            <Loader />
          ) : orders.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No orders yet"
              description="Once you place an order, you can track its status right here."
              actionLabel="Shop TeaLeaf"
              actionTo="/shop"
            />
          ) : (
            <div className="space-y-5">
              {orders.map((order) => (
                <Link
                  key={order._id}
                  to={`/orders/${order._id}`}
                  className="card-surface block p-6 transition hover:border-forest dark:hover:border-gold"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-espresso/10 pb-4 dark:border-cream/10">
                    <div>
                      <p className="font-serif text-2xl font-medium text-forest dark:text-cream">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-espresso/60 dark:text-cream/60">
                        Placed on{' '}
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          STATUS_BADGE[order.orderStatus] || STATUS_BADGE.Pending
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                      <span className="text-lg font-semibold text-forest dark:text-gold">
                        {formatINR(order.totalPrice)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 text-xs">
                        <img
                          src={resolveImageUrl(item.image)}
                          alt={item.name}
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-espresso/60 dark:text-cream/60">
                            {item.weight} × {item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
