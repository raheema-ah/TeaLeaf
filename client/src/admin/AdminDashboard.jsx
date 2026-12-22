import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  ShoppingCart,
  Users,
  IndianRupee,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api, { formatINR } from '../services/api';
import Loader from '../components/Loader';
import SEO from '../components/SEO';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading analytics..." />;
  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error || 'Unable to load dashboard.'}
      </div>
    );
  }

  const { stats, recentOrders, lowStockProducts, salesChart } = data;

  const cards = [
    { label: 'Total Sales', value: formatINR(stats.totalSales), icon: IndianRupee, accent: 'bg-forest text-gold' },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingCart, accent: 'bg-gold/20 text-gold-700' },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: Clock, accent: 'bg-amber-100 text-amber-800' },
    { label: 'Total Products', value: stats.totalProducts, icon: Package, accent: 'bg-forest/10 text-forest' },
    { label: 'Customers', value: stats.totalCustomers, icon: Users, accent: 'bg-espresso/10 text-espresso' },
  ];

  return (
    <>
      <SEO title="Admin Dashboard" />
      <div className="space-y-8">
        <div>
          <h1 className="font-serif text-4xl font-medium text-forest dark:text-cream">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-espresso/65 dark:text-cream/70">
            Live snapshot of TeaLeaf sales, orders, customers, and inventory health.
          </p>
        </div>

        {/* Stat Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {cards.map(({ label, value, icon: Icon, accent }) => (
            <div key={label} className="card-surface p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-espresso/60 dark:text-cream/60">
                  {label}
                </p>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-serif text-3xl font-semibold text-forest dark:text-cream">
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* Sales Chart + Low Stock */}
        <div className="grid gap-6 xl:grid-cols-3">
          <div className="card-surface p-6 xl:col-span-2">
            <h2 className="font-serif text-2xl font-medium text-forest dark:text-cream">
              Sales Overview
            </h2>
            <div className="mt-4 h-72 w-full">
              {salesChart.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-espresso/55 dark:text-cream/55">
                  Sales chart will populate automatically as orders are placed.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesChart}>
                    <defs>
                      <linearGradient id="tlGold" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#244B35" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#244B35" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2d7be" opacity={0.5} />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(val) => formatINR(val)} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#244B35"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#tlGold)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="card-surface p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-serif text-2xl font-medium text-forest dark:text-cream">
                <AlertTriangle className="h-5 w-5 text-amber-600" /> Low Stock
              </h2>
              <Link
                to="/admin/inventory"
                className="text-xs font-semibold text-forest hover:text-gold dark:text-gold"
              >
                Manage →
              </Link>
            </div>
            {lowStockProducts.length === 0 ? (
              <p className="mt-6 text-sm text-espresso/60 dark:text-cream/65">
                All products are currently stocked above alert thresholds.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-espresso/10 dark:divide-cream/10">
                {lowStockProducts.map((p) => (
                  <li key={p._id} className="flex items-center justify-between py-3 text-sm">
                    <span className="truncate pr-3 font-medium">{p.name}</span>
                    <span className="shrink-0 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700 dark:bg-red-900/30 dark:text-red-300">
                      {p.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="card-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-espresso/10 p-6 dark:border-cream/10">
            <h2 className="font-serif text-2xl font-medium text-forest dark:text-cream">
              Recent Orders
            </h2>
            <Link
              to="/admin/orders"
              className="text-xs font-semibold uppercase tracking-wider text-forest hover:text-gold dark:text-gold"
            >
              View All Orders →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-cream/60 text-xs uppercase tracking-wider text-espresso/60 dark:bg-forest-800 dark:text-cream/65">
                <tr>
                  <th className="px-6 py-3">Order</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Payment</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-espresso/10 dark:divide-cream/10">
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-espresso/60">
                      No orders have been placed yet.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-cream/40 dark:hover:bg-forest-800/50">
                      <td className="px-6 py-4 font-semibold text-forest dark:text-cream">
                        {order.orderNumber}
                      </td>
                      <td className="px-6 py-4">{order.shippingAddress?.name || order.user?.name}</td>
                      <td className="px-6 py-4 text-xs">
                        {order.paymentMethod} · <span className="font-semibold">{order.paymentStatus}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="rounded-full bg-forest/10 px-2.5 py-1 text-xs font-semibold text-forest dark:bg-gold/15 dark:text-gold">
                          {order.orderStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-forest dark:text-gold">
                        {formatINR(order.totalPrice)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
