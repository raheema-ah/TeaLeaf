import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Leaf,
  PackageCheck,
  ShoppingBag,
  Headphones,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import api, { resolveImageUrl } from '../services/api';
import ProductCard from '../components/ProductCard';
import SEO from '../components/SEO';
import { JOURNAL_ARTICLES } from '../assets/journalData';
import { useToast } from '../context/ToastContext';

const HOME_CATEGORIES = [
  {
    name: 'Tea Powder',
    slug: 'tea',
    description: 'Malty Assam and robust black tea crafted for everyday warmth.',
    image: '/images/assam-tea.jpg',
  },
  {
    name: 'Coffee Powder',
    slug: 'coffee',
    description: 'Finely ground roasted coffee and smooth instant blends.',
    image:
      'https://images.unsplash.com/photo-1646908499080-e412060bcfe2?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Green Tea',
    slug: 'green-tea',
    description: 'Crisp, delicate whole leaves for a light and refreshing cup.',
    image: '/images/green-tea.jpg',
  },
  {
    name: 'Herbal Tea',
    slug: 'herbal-tea',
    description: 'Gentle botanical blends with blossoms, tulsi, and lemongrass.',
    image: '/images/herbal-tea.jpg',
  },
  {
    name: 'Masala Tea',
    slug: 'masala-tea',
    description: 'Aromatic Indian chai layered with warm traditional spices.',
    image: '/images/masala-tea.jpg',
  },
  {
    name: 'Gift Collections',
    slug: 'gift-sets',
    description: 'Curated hampers and duo boxes wrapped for thoughtful gifting.',
    image:
      'https://images.unsplash.com/photo-1544377208-215a63786183?auto=format&fit=crop&w=900&q=80',
  },
];

const WHY_CHOOSE = [
  {
    icon: Leaf,
    title: 'Carefully Selected Products',
    description:
      'Every tea blend and coffee roast in our catalogue is chosen for balanced aroma, colour, and everyday enjoyment.',
  },
  {
    icon: PackageCheck,
    title: 'Freshness-Focused Packaging',
    description:
      'Sealed pouches and keepsake boxes help protect delicate flavours and fragrance on their way to your kitchen.',
  },
  {
    icon: ShoppingBag,
    title: 'Convenient Shopping',
    description:
      'Browse by category, choose your preferred pack weight, and check out seamlessly with Cash on Delivery or online payment.',
  },
  {
    icon: Headphones,
    title: 'Customer Support',
    description:
      'Questions about brewing, gifting, or orders? Reach our team anytime through the contact page or WhatsApp enquiry.',
  },
];

export default function HomePage() {
  const { showToast } = useToast();
  const [bestSellers, setBestSellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    const loadHomeData = async () => {
      try {
        const [bestRes, newRes] = await Promise.all([
          api.get('/products?bestSeller=true&limit=4'),
          api.get('/products?newArrival=true&limit=4&sort=newest'),
        ]);
        if (!mounted) return;
        setBestSellers(bestRes.data.products || []);
        setNewArrivals(newRes.data.products || []);
      } catch (err) {
        if (mounted) setApiError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadHomeData();
    return () => {
      mounted = false;
    };
  }, []);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/newsletter', { email: email.trim() });
      showToast(data.message);
      setEmail('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO
        title="Nature in Every Sip"
        description="From lush tea gardens to freshly roasted coffee beans, experience nature's finest flavours in every cup with TeaLeaf."
      />

      {/* A. Hero Section */}
      <section className="relative flex min-h-[82vh] items-center overflow-hidden bg-forest-950">
        <img
          src="/images/hero-plantation.jpg"
          alt="Misty emerald Indian tea plantation at golden sunrise"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950/90 via-forest-950/60 to-forest-950/15" />
        <div className="container-lux relative z-10 py-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-forest-950/50 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-200 backdrop-blur-sm animate-fade-up">
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              TeaLeaf · Nature in Every Sip
            </span>
            <h1 className="mt-6 font-serif text-5xl font-medium leading-[1.06] text-cream sm:text-6xl lg:text-7xl animate-fade-up-delay">
              Discover the Art of Every Sip
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/85 sm:text-lg animate-fade-up-delay-2">
              From lush tea gardens to freshly roasted coffee beans, experience nature&apos;s finest
              flavours in every cup.
            </p>
            <div className="mt-10 flex flex-wrap gap-4 animate-fade-up-delay-2">
              <Link to="/shop" className="btn-gold">
                Explore Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center justify-center rounded-full border border-cream/55 px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-cream transition duration-300 hover:border-gold hover:bg-cream/10"
              >
                Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* B. Brand Introduction */}
      <section className="border-b border-espresso/[0.06] bg-cream py-20 sm:py-24 dark:border-cream/10 dark:bg-forest-950">
        <div className="container-lux max-w-3xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-600 dark:text-gold">
            Welcome to TeaLeaf
          </p>
          <h2 className="mt-4 font-serif text-4xl font-medium text-forest sm:text-5xl dark:text-cream">
            Rooted in Nature. Crafted for You.
          </h2>
          <div className="mx-auto mt-5 h-[1.5px] w-16 bg-gold" />
          <p className="mt-6 text-base leading-relaxed text-espresso/75 sm:text-lg dark:text-cream/75">
            At TeaLeaf, we celebrate the simple pleasure of a perfect cup. Explore our collection of
            carefully selected teas and coffees, created to bring warmth and flavour to your
            everyday moments.
          </p>
        </div>
      </section>

      {/* C. Shop by Category */}
      <section className="bg-white py-20 sm:py-24 dark:bg-forest-900/50">
        <div className="container-lux">
          <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 dark:text-gold">
                Curated Pantry
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium text-forest sm:text-5xl dark:text-cream">
                Shop by Category
              </h2>
            </div>
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-forest transition hover:text-gold dark:text-gold-200 dark:hover:text-gold"
            >
              View All Collections <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {HOME_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                to={`/shop?category=${cat.slug}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-espresso/[0.06] bg-cream shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-soft dark:border-cream/10 dark:bg-forest-900"
              >
                <div className="aspect-[4/3] overflow-hidden bg-cream-200 dark:bg-forest-800">
                  <img
                    src={resolveImageUrl(cat.image)}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-serif text-2xl font-semibold text-forest transition group-hover:text-gold-600 dark:text-cream dark:group-hover:text-gold">
                    {cat.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-espresso/70 dark:text-cream/70">
                    {cat.description}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold uppercase tracking-[0.16em] text-forest dark:text-gold">
                    Explore <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* D. Best Sellers */}
      <section className="bg-cream py-20 sm:py-24 dark:bg-forest-950">
        <div className="container-lux">
          <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 dark:text-gold">
                Most Loved
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium text-forest sm:text-5xl dark:text-cream">
                Customer Favourites
              </h2>
            </div>
            <Link to="/shop" className="btn-outline">
              Shop All Products
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="aspect-[3/4] animate-pulse rounded-2xl bg-espresso/10 dark:bg-forest-800/60"
                />
              ))}
            </div>
          ) : apiError ? (
            <div className="rounded-2xl border border-gold/30 bg-white p-8 text-center text-sm text-espresso/75 dark:bg-forest-900 dark:text-cream/80">
              <p className="font-medium text-forest dark:text-gold">
                Products are currently loading once the API server is connected.
              </p>
              <p className="mt-1 text-xs text-espresso/60 dark:text-cream/60">{apiError}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {bestSellers.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* E. Promotional Banner */}
      <section className="relative overflow-hidden bg-forest py-24 text-cream">
        <img
          src="/images/cardamom-tea.jpg"
          alt="Aromatic cardamom tea morning setup"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950/90 via-forest/85 to-forest-900/75" />
        <div className="container-lux relative z-10 flex flex-col items-center text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-200">
            Morning Rituals
          </p>
          <h2 className="mt-4 max-w-2xl font-serif text-4xl font-medium leading-tight sm:text-6xl">
            Make Every Morning Special
          </h2>
          <p className="mt-4 max-w-xl text-base text-cream/80 sm:text-lg">
            Find your perfect tea and coffee companion.
          </p>
          <Link to="/shop" className="btn-gold mt-8">
            Shop Collection <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* F. Why Choose TeaLeaf? */}
      <section className="bg-white py-20 sm:py-24 dark:bg-forest-900/50">
        <div className="container-lux">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 dark:text-gold">
              The TeaLeaf Promise
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-forest sm:text-5xl dark:text-cream">
              Why Choose TeaLeaf?
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-espresso/[0.06] bg-cream/70 p-7 text-center transition duration-300 hover:-translate-y-1 hover:shadow-card dark:border-cream/10 dark:bg-forest-900"
              >
                <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-forest text-gold">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-2xl font-semibold text-forest dark:text-cream">
                  {title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-espresso/70 dark:text-cream/70">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* G. New Arrivals */}
      <section className="bg-cream py-20 sm:py-24 dark:bg-forest-950">
        <div className="container-lux">
          <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 dark:text-gold">
                Fresh Additions
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium text-forest sm:text-5xl dark:text-cream">
                New Arrivals
              </h2>
            </div>
            <Link to="/shop?sort=newest" className="btn-outline">
              Explore Newest
            </Link>
          </div>

          {!loading && newArrivals.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {newArrivals.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="aspect-[3/4] animate-pulse rounded-2xl bg-espresso/10 dark:bg-forest-800/60"
                />
              ))}
            </div>
          ) : (
            <p className="text-center text-sm text-espresso/60 dark:text-cream/60">
              New blends added through the admin panel will appear here automatically.
            </p>
          )}
        </div>
      </section>

      {/* H. Tea & Coffee Journal */}
      <section className="bg-white py-20 sm:py-24 dark:bg-forest-900/50">
        <div className="container-lux">
          <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 dark:text-gold">
                Brew & Read
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium text-forest sm:text-5xl dark:text-cream">
                Tea &amp; Coffee Journal
              </h2>
            </div>
            <Link
              to="/journal"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-forest transition hover:text-gold dark:text-gold-200"
            >
              Read All Stories <BookOpen className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {JOURNAL_ARTICLES.map((article) => (
              <Link
                key={article.slug}
                to={`/journal/${article.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-espresso/[0.06] bg-cream shadow-card transition hover:-translate-y-1 dark:border-cream/10 dark:bg-forest-900"
              >
                <div className="aspect-[16/10] overflow-hidden bg-cream-200">
                  <img
                    src={article.image}
                    alt={article.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-600 dark:text-gold">
                    {article.category} · {article.readTime}
                  </span>
                  <h3 className="mt-2.5 font-serif text-2xl font-semibold leading-snug text-forest transition group-hover:text-gold-600 dark:text-cream dark:group-hover:text-gold">
                    {article.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-espresso/70 dark:text-cream/70">
                    {article.excerpt}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold uppercase tracking-[0.14em] text-forest dark:text-gold">
                    Read Article <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* I. Newsletter */}
      <section className="border-t border-espresso/[0.06] bg-cream py-20 dark:border-cream/10 dark:bg-forest-950">
        <div className="container-lux">
          <div className="mx-auto max-w-2xl rounded-3xl border border-gold/25 bg-forest p-8 text-center text-cream shadow-soft sm:p-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-200">
              Journal &amp; Releases
            </p>
            <h2 className="mt-3 font-serif text-4xl font-medium sm:text-5xl">
              Stay Connected with TeaLeaf
            </h2>
            <p className="mt-3 text-sm text-cream/80 sm:text-base">
              Receive seasonal launches, brewing guides, and thoughtful gifting ideas directly in
              your inbox.
            </p>
            <form
              onSubmit={handleNewsletter}
              className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address"
                className="flex-1 rounded-full border border-cream/25 bg-cream/10 px-5 py-3 text-sm text-cream placeholder:text-cream/55 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40"
              />
              <button type="submit" disabled={submitting} className="btn-gold shrink-0">
                {submitting ? 'Joining...' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
