import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  User,
  ShoppingBag,
  Sun,
  Moon,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import Logo from './Logo';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { to: '/', label: 'HOME', end: true },
  { to: '/shop', label: 'SHOP' },
  { to: '/collections', label: 'COLLECTIONS' },
  { to: '/gifting', label: 'GIFTING' },
  { to: '/journal', label: 'TEA JOURNAL' },
  { to: '/about', label: 'ABOUT' },
  { to: '/contact', label: 'CONTACT' },
];

export default function Navbar() {
  const { darkMode, toggleDarkMode } = useTheme();
  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? 'nav-glass border-b border-espresso/10 bg-cream/90 shadow-sm dark:border-cream/10 dark:bg-forest-950/90'
            : 'border-b border-espresso/[0.06] bg-cream/95 dark:border-cream/10 dark:bg-forest-950'
        }`}
      >
        <div className="container-lux flex h-20 items-center justify-between gap-2 sm:gap-4">
          {/* Left: Brand Logo */}
          <Link to="/" className="min-w-0 shrink-0 focus:outline-none" aria-label="TeaLeaf Home">
            <Logo />
          </Link>

          {/* Center: Desktop Nav */}
          <nav className="hidden items-center gap-5 xl:gap-7 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative whitespace-nowrap text-[11px] font-semibold tracking-[0.14em] transition-colors ${
                    isActive
                      ? 'text-forest after:absolute after:-bottom-1.5 after:left-0 after:h-[1.5px] after:w-full after:bg-gold dark:text-gold'
                      : 'text-espresso/75 hover:text-forest dark:text-cream/80 dark:hover:text-gold'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Actions */}
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="rounded-full p-1.5 text-espresso/80 transition hover:bg-forest/10 hover:text-forest sm:p-2 dark:text-cream/80 dark:hover:bg-cream/10 dark:hover:text-gold"
            >
              <Search className="h-[19px] w-[19px]" />
            </button>

            <button
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-full p-1.5 text-espresso/80 transition hover:bg-forest/10 hover:text-forest sm:p-2 dark:text-cream/80 dark:hover:bg-cream/10 dark:hover:text-gold"
            >
              {darkMode ? <Sun className="h-[19px] w-[19px]" /> : <Moon className="h-[19px] w-[19px]" />}
            </button>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative hidden rounded-full p-2 text-espresso/80 transition hover:bg-forest/10 hover:text-forest sm:inline-flex dark:text-cream/80 dark:hover:bg-cream/10 dark:hover:text-gold"
            >
              <Heart className="h-[19px] w-[19px]" />
              {wishlist.length > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-espresso-900">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                aria-label="Admin dashboard"
                title="Admin Dashboard"
                className="hidden rounded-full p-2 text-forest transition hover:bg-forest/10 sm:inline-flex dark:text-gold dark:hover:bg-cream/10"
              >
                <ShieldCheck className="h-[19px] w-[19px]" />
              </Link>
            )}

            <Link
              to={isAuthenticated ? '/account' : '/login'}
              aria-label={isAuthenticated ? 'My Account' : 'Sign In'}
              className="rounded-full p-1.5 text-espresso/80 transition hover:bg-forest/10 hover:text-forest sm:p-2 dark:text-cream/80 dark:hover:bg-cream/10 dark:hover:text-gold"
            >
              <User className="h-[19px] w-[19px]" />
            </Link>

            <Link
              to="/cart"
              aria-label="Shopping bag"
              className="relative rounded-full p-1.5 text-espresso/80 transition hover:bg-forest/10 hover:text-forest sm:p-2 dark:text-cream/80 dark:hover:bg-cream/10 dark:hover:text-gold"
            >
              <ShoppingBag className="h-[19px] w-[19px]" />
              {cart.itemCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-forest px-1 text-[10px] font-bold text-cream dark:bg-gold dark:text-espresso-900">
                  {cart.itemCount}
                </span>
              )}
            </Link>

            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              className="ml-1 shrink-0 rounded-full border border-espresso/15 p-1.5 text-espresso transition hover:bg-forest/10 lg:hidden sm:p-2 dark:border-cream/15 dark:text-cream dark:hover:bg-cream/10"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Search Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center bg-espresso-900/60 px-4 pt-24 backdrop-blur-sm animate-fade-in"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-gold/30 bg-cream p-6 shadow-2xl dark:bg-forest-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-2xl font-medium text-forest dark:text-cream">
                Search TeaLeaf
              </h2>
              <button
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="rounded-full p-1.5 text-espresso/70 hover:bg-forest/10 dark:text-cream/70"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Assam tea, masala chai, coffee powder..."
                className="input-lux"
              />
              <button type="submit" className="btn-primary shrink-0 px-5">
                Search
              </button>
            </form>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-espresso/60 dark:text-cream/60">Popular:</span>
              {['Assam Tea', 'Masala Tea', 'Green Tea', 'Coffee', 'Gift Box'].map((term) => (
                <button
                  key={term}
                  onClick={() => {
                    setSearchOpen(false);
                    navigate(`/shop?search=${encodeURIComponent(term)}`);
                  }}
                  className="rounded-full border border-espresso/15 px-3 py-1 text-espresso/80 transition hover:border-forest hover:text-forest dark:border-cream/20 dark:text-cream/80 dark:hover:border-gold dark:hover:text-gold"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div
            className="absolute inset-0 bg-espresso-900/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute right-0 top-0 flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto bg-cream p-6 shadow-2xl dark:bg-forest-950">
            <div className="mb-6 flex items-center justify-between border-b border-espresso/10 pb-4 dark:border-cream/10">
              <Logo />
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="rounded-full p-2 text-espresso hover:bg-forest/10 dark:text-cream"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3 text-xs font-semibold tracking-[0.15em] transition ${
                      isActive
                        ? 'bg-forest text-cream dark:bg-gold dark:text-espresso-900'
                        : 'text-espresso/80 hover:bg-forest/10 dark:text-cream/85 dark:hover:bg-cream/10'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-6 space-y-2 border-t border-espresso/10 pt-5 dark:border-cream/10">
              <Link
                to="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-xl px-4 py-2.5 text-sm text-espresso hover:bg-forest/10 dark:text-cream"
              >
                <span className="flex items-center gap-2.5">
                  <Heart className="h-4 w-4 text-gold" /> Wishlist
                </span>
                <span className="text-xs font-semibold text-forest dark:text-gold">
                  {wishlist.length}
                </span>
              </Link>
              <Link
                to={isAuthenticated ? '/account' : '/login'}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm text-espresso hover:bg-forest/10 dark:text-cream"
              >
                <User className="h-4 w-4 text-gold" />
                {isAuthenticated ? 'My Account' : 'Sign In / Register'}
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl bg-forest/10 px-4 py-2.5 text-sm font-medium text-forest dark:bg-gold/15 dark:text-gold"
                >
                  <ShieldCheck className="h-4 w-4" /> Admin Dashboard
                </Link>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
