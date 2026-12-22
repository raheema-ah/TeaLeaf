import { Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';
import EmptyState from '../components/EmptyState';
import SEO from '../components/SEO';

export default function WishlistPage() {
  const { wishlist } = useWishlist();

  return (
    <>
      <SEO title="Wishlist" />
      <div className="container-lux py-14">
        <div className="mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 dark:text-gold">
            Saved Favourites
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-forest sm:text-5xl dark:text-cream">
            My Wishlist
          </h1>
        </div>

        {wishlist.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your wishlist is waiting"
            description="Tap the heart icon on any tea or coffee blend to save it here for later."
            actionLabel="Browse Products"
            actionTo="/shop"
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {wishlist.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
