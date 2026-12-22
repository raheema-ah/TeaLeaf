import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import SEO from '../components/SEO';

const CATEGORY_TABS = [
  { slug: 'all', label: 'All Products' },
  { slug: 'tea', label: 'Tea' },
  { slug: 'coffee', label: 'Coffee' },
  { slug: 'green-tea', label: 'Green Tea' },
  { slug: 'herbal-tea', label: 'Herbal Tea' },
  { slug: 'masala-tea', label: 'Masala Tea' },
  { slug: 'gift-sets', label: 'Gift Sets' },
];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'all';
  const initialSearch = searchParams.get('search') || '';
  const initialSort = searchParams.get('sort') || 'newest';

  const [category, setCategory] = useState(initialCategory);
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [appliedSearch, setAppliedSearch] = useState(initialSearch);
  const [sort, setSort] = useState(initialSort);
  const [maxPrice, setMaxPrice] = useState(1500);
  const [onlyInStock, setOnlyInStock] = useState(false);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(CATEGORY_TABS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Keep synced when navigating via navbar search or category links
  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    const q = searchParams.get('search') || '';
    setSearchInput(q);
    setAppliedSearch(q);
    setSort(searchParams.get('sort') || 'newest');
  }, [searchParams]);

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => {
        if (data.categories?.length) {
          setCategories([
            { slug: 'all', label: 'All Products' },
            ...data.categories.map((c) => ({ slug: c.slug, label: c.name })),
          ]);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (category && category !== 'all') params.set('category', category);
        if (appliedSearch.trim()) params.set('search', appliedSearch.trim());
        if (sort) params.set('sort', sort);
        if (maxPrice < 1500) params.set('maxPrice', String(maxPrice));
        params.set('limit', '60');

        const { data } = await api.get(`/products?${params.toString()}`);
        if (active) setProducts(data.products || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProducts();
    return () => {
      active = false;
    };
  }, [category, appliedSearch, sort, maxPrice]);

  const visibleProducts = useMemo(() => {
    if (!onlyInStock) return products;
    return products.filter((p) => (p.stock || 0) > 0);
  }, [products, onlyInStock]);

  const updateCategory = (slug) => {
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (searchInput.trim()) next.set('search', searchInput.trim());
    else next.delete('search');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setMaxPrice(1500);
    setOnlyInStock(false);
    setSearchInput('');
    setSearchParams({});
  };

  const hasFilters =
    category !== 'all' || appliedSearch.trim() !== '' || maxPrice < 1500 || onlyInStock || sort !== 'newest';

  return (
    <>
      <SEO
        title="Shop Tea & Coffee"
        description="Browse TeaLeaf's complete catalogue of Assam tea, coffee powder, green tea, herbal blends, masala chai, and gift boxes."
      />

      {/* Page Header */}
      <section className="border-b border-espresso/[0.06] bg-white py-14 dark:border-cream/10 dark:bg-forest-900/60">
        <div className="container-lux text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-600 dark:text-gold">
            The Catalogue
          </p>
          <h1 className="mt-3 font-serif text-5xl font-medium text-forest sm:text-6xl dark:text-cream">
            Shop TeaLeaf
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-espresso/70 sm:text-base dark:text-cream/70">
            Explore carefully selected teas, aromatic coffees, and giftable hampers tailored to
            every daily ritual.
          </p>
        </div>
      </section>

      <section className="container-lux py-12">
        {/* Category pills */}
        <div className="mb-8 flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => updateCategory(cat.slug)}
              className={`rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition ${
                category === cat.slug
                  ? 'bg-forest text-cream shadow-sm dark:bg-gold dark:text-espresso-900'
                  : 'border border-espresso/15 bg-white text-espresso/75 hover:border-forest hover:text-forest dark:border-cream/15 dark:bg-forest-900 dark:text-cream/80 dark:hover:border-gold dark:hover:text-gold'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search & Filter Toolbar */}
        <div className="mb-10 grid gap-4 rounded-2xl border border-espresso/[0.06] bg-white p-4 shadow-card lg:grid-cols-12 lg:items-center lg:p-5 dark:border-cream/10 dark:bg-forest-900">
          <form onSubmit={handleSearchSubmit} className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso/45 dark:text-cream/50" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by product name..."
              className="input-lux pl-10"
            />
          </form>

          <div className="flex flex-wrap items-center gap-3 lg:col-span-4">
            <SlidersHorizontal className="h-4 w-4 text-forest dark:text-gold" />
            <label className="text-xs font-medium text-espresso/70 dark:text-cream/75">
              Max Price: <strong className="text-forest dark:text-gold">₹{maxPrice}</strong>
            </label>
            <input
              type="range"
              min="150"
              max="1500"
              step="50"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-32 accent-[#244B35] sm:w-40"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-4 lg:justify-end">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-espresso/75 dark:text-cream/80">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="h-4 w-4 rounded accent-[#244B35]"
              />
              In Stock Only
            </label>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="rounded-xl border border-espresso/15 bg-cream/60 px-3.5 py-2.5 text-xs font-medium text-espresso focus:border-forest focus:outline-none dark:border-cream/15 dark:bg-forest-800 dark:text-cream"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="popular">Popular</option>
            </select>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/20"
              >
                <X className="h-3.5 w-3.5" /> Clear
              </button>
            )}
          </div>
        </div>

        {/* Results Meta */}
        {!loading && !error && (
          <p className="mb-6 text-xs uppercase tracking-[0.14em] text-espresso/55 dark:text-cream/60">
            Showing {visibleProducts.length} product{visibleProducts.length === 1 ? '' : 's'}
          </p>
        )}

        {/* Grid */}
        {loading ? (
          <Loader text="Loading TeaLeaf collection..." />
        ) : error ? (
          <EmptyState
            title="Unable to load products"
            description={error}
            actionLabel="Return Home"
            actionTo="/"
          />
        ) : visibleProducts.length === 0 ? (
          <EmptyState
            title="No matching blends found"
            description="Try adjusting your search keywords, category, or price filter."
            actionLabel="Browse All"
            actionTo="/shop"
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
