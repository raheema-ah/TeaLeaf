import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api, { resolveImageUrl } from '../services/api';
import Loader from '../components/Loader';
import SEO from '../components/SEO';

export default function CollectionsPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SEO
        title="Collections"
        description="Explore all TeaLeaf tea, coffee, herbal infusion, masala chai, and gift collections."
      />
      <section className="border-b border-espresso/[0.06] bg-white py-16 text-center dark:border-cream/10 dark:bg-forest-900/60">
        <div className="container-lux">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-600 dark:text-gold">
            Curated Families
          </p>
          <h1 className="mt-3 font-serif text-5xl font-medium text-forest sm:text-6xl dark:text-cream">
            Our Collections
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-espresso/70 sm:text-base dark:text-cream/70">
            Find your preferred cup—from brisk everyday teas to fragrant spice blends and gifts.
          </p>
        </div>
      </section>

      <section className="container-lux py-16">
        {loading ? (
          <Loader />
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/shop?category=${cat.slug}`}
                className="group overflow-hidden rounded-3xl border border-espresso/[0.06] bg-white shadow-card transition hover:-translate-y-1 hover:shadow-soft dark:border-cream/10 dark:bg-forest-900"
              >
                <div className="aspect-[4/3] overflow-hidden bg-cream-200">
                  <img
                    src={resolveImageUrl(cat.image)}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-serif text-3xl font-medium text-forest dark:text-cream">
                      {cat.name}
                    </h2>
                    <span className="rounded-full bg-cream px-3 py-1 text-xs font-medium text-espresso/70 dark:bg-forest-800 dark:text-cream/75">
                      {cat.productCount} item{cat.productCount === 1 ? '' : 's'}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-espresso/70 dark:text-cream/70">
                    {cat.description}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-forest dark:text-gold">
                    Explore Collection <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
