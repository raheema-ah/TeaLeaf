import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Boxes,
  Settings,
  LogOut,
  Menu,
  X,
  Store,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products & Categories', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/settings', label: 'Settings & Enquiries', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    showToast('Signed out of admin panel.', 'info');
    navigate('/admin/login');
  };

  const navContent = (
    <div className="flex h-full flex-col bg-forest-900 text-cream">
      <div className="flex items-center justify-between border-b border-cream/10 px-6 py-5">
        <Link to="/admin">
          <Logo light />
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-cream/70 hover:text-gold lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <p className="px-6 pt-5 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-200/75">
        Admin Panel
      </p>
      <nav className="mt-3 flex-1 space-y-1 px-3">
        {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? 'bg-gold text-espresso-900'
                  : 'text-cream/80 hover:bg-cream/10 hover:text-cream'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="space-y-2 border-t border-cream/10 p-4">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm text-cream/80 transition hover:bg-cream/10"
        >
          <Store className="h-4 w-4 text-gold" /> View Storefront
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm text-red-300 transition hover:bg-red-900/30"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
        <p className="px-4 pt-2 text-[11px] text-cream/50 truncate">{user?.email}</p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cream dark:bg-forest-950">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{navContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-espresso-900/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-64">{navContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-espresso/10 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8 dark:border-cream/10 dark:bg-forest-900">
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin menu"
            aria-expanded={sidebarOpen}
            className="shrink-0 rounded-lg border border-espresso/15 p-2 text-espresso hover:bg-forest/10 lg:hidden dark:border-cream/15 dark:text-cream"
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="truncate font-serif text-lg font-medium text-forest sm:text-xl dark:text-cream">
            TeaLeaf Management Console
          </p>
          <span className="hidden rounded-full bg-forest/10 px-3 py-1 text-xs font-semibold text-forest sm:inline-block dark:bg-gold/15 dark:text-gold">
            {user?.name || 'Administrator'}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
