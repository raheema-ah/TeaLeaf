import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Package, User, ShieldCheck } from 'lucide-react';
import api, { formatINR } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SEO from '../components/SEO';

const STATUS_BADGE = {
  Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  Confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  Processing: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  Shipped: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  Delivered: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  Cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export default function AccountPage() {
  const { user, logout, updateProfile, isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    addressLine: user?.defaultAddress?.addressLine || '',
    city: user?.defaultAddress?.city || '',
    state: user?.defaultAddress?.state || '',
    pincode: user?.defaultAddress?.pincode || '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/orders/my-orders')
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => {});
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        name: form.name,
        phone: form.phone,
        defaultAddress: {
          fullName: form.name,
          phone: form.phone,
          addressLine: form.addressLine,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
        },
      });
      showToast('Profile saved successfully.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('Signed out successfully.', 'info');
    navigate('/');
  };

  return (
    <>
      <SEO title="My Account" />
      <div className="container-lux py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-espresso/10 pb-6 dark:border-cream/10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 dark:text-gold">
              Customer Account
            </p>
            <h1 className="mt-2 font-serif text-4xl font-medium text-forest sm:text-5xl dark:text-cream">
              Hello, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-espresso/65 dark:text-cream/70">{user?.email}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {isAdmin && (
              <Link to="/admin" className="btn-gold">
                <ShieldCheck className="h-4 w-4" /> Admin Dashboard
              </Link>
            )}
            <button onClick={handleLogout} className="btn-outline">
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Profile Form */}
          <div className="card-surface p-6 sm:p-8 lg:col-span-5">
            <h2 className="flex items-center gap-2 font-serif text-3xl font-medium text-forest dark:text-cream">
              <User className="h-5 w-5 text-gold" /> Profile &amp; Address
            </h2>
            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Full name"
                className="input-lux"
              />
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Phone number"
                className="input-lux"
              />
              <textarea
                rows={2}
                value={form.addressLine}
                onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
                placeholder="Default shipping address"
                className="input-lux"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="City"
                  className="input-lux"
                />
                <input
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  placeholder="State"
                  className="input-lux"
                />
              </div>
              <input
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                placeholder="6-digit PIN code"
                maxLength={6}
                className="input-lux"
              />
              <button type="submit" disabled={saving} className="btn-primary w-full">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>

          {/* Orders History */}
          <div className="card-surface p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-serif text-3xl font-medium text-forest dark:text-cream">
                <Package className="h-5 w-5 text-gold" /> Recent Orders
              </h2>
              <Link
                to="/orders"
                className="text-xs font-semibold uppercase tracking-wider text-forest hover:text-gold dark:text-gold-200"
              >
                View All →
              </Link>
            </div>

            {orders.length === 0 ? (
              <p className="mt-6 text-sm text-espresso/65 dark:text-cream/70">
                You haven&apos;t placed any orders yet.{' '}
                <Link to="/shop" className="font-semibold text-forest underline dark:text-gold">
                  Start shopping
                </Link>
              </p>
            ) : (
              <div className="mt-6 space-y-3">
                {orders.slice(0, 6).map((order) => (
                  <Link
                    key={order._id}
                    to={`/orders/${order._id}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-espresso/10 bg-cream/50 p-4 transition hover:border-forest dark:border-cream/10 dark:bg-forest-800/60 dark:hover:border-gold"
                  >
                    <div>
                      <p className="text-sm font-semibold text-forest dark:text-cream">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-espresso/60 dark:text-cream/60">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}{' '}
                        · {order.items.length} item{order.items.length === 1 ? '' : 's'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          STATUS_BADGE[order.orderStatus] || STATUS_BADGE.Pending
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                      <span className="font-semibold text-forest dark:text-gold">
                        {formatINR(order.totalPrice)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
