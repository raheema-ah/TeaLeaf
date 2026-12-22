import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gift, Sparkles } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import SEO from '../components/SEO';

export default function GiftingPage() {
  const [gifts, setGifts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/products?category=gift-sets')
      .then(({ data }) => setGifts(data.products || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SEO
        title="Gifting & Hampers"
        description="Thoughtful tea gift boxes, festive hampers, and tea & coffee combo packs from TeaLeaf."
      />
      <section className="relative overflow-hidden bg-forest-900 py-20 text-cream">
        <img
          src="https://images.unsplash.com/photo-1544377208-215a63786183?auto=format&fit=crop&w=1400&q=80"
          alt="Curated TeaLeaf gift box"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="container-lux relative z-10 max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-200">
            <Gift className="h-3.5 w-3.5" /> Thoughtful Gifting
          </span>
          <h1 className="mt-5 font-serif text-5xl font-medium sm:text-6xl">
            Gift Hampers &amp; Combo Packs
          </h1>
          <p className="mt-4 text-base text-cream/80">
            Share warmth on birthdays, festivals, and special occasions with TeaLeaf keepsake boxes
            and curated duo packs.
          </p>
        </div>
      </section>

      <section className="container-lux py-16">
        {loading ? (
          <Loader />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {gifts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

        <div className="mt-16 rounded-3xl border border-gold/30 bg-white p-8 text-center shadow-card sm:p-12 dark:bg-forest-900">
          <Sparkles className="mx-auto h-7 w-7 text-gold" />
          <h2 className="mt-3 font-serif text-3xl font-medium text-forest sm:text-4xl dark:text-cream">
            Custom Bulk or Festive Enquiries
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-espresso/70 dark:text-cream/75">
            Planning corporate gifts or wedding favours? Reach out to our team and we will help you
            put together a tailored TeaLeaf selection.
          </p>
          <Link to="/contact" className="btn-primary mt-6">
            Send a Gifting Enquiry
          </Link>
        </div>
      </section>
    </>
  );
}
