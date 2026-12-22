import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { formatINR, resolveImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const wished = isInWishlist(product._id);
  const inStock = (product.stock || 0) > 0;
  const hasGenuineReviews = (product.numReviews || 0) > 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-espresso/[0.06] bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft dark:border-cream/10 dark:bg-forest-900/90">
      {/* Image area */}
      <div className="relative aspect-square overflow-hidden bg-cream-200 dark:bg-forest-800">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={resolveImageUrl(product.images?.[0])}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {!inStock ? (
            <span className="rounded-full bg-espresso-900/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream">
              Out of Stock
            </span>
          ) : product.isBestSeller ? (
            <span className="rounded-full bg-forest/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream">
              Best Seller
            </span>
          ) : product.isNewArrival ? (
            <span className="rounded-full bg-gold px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-espresso-900">
              New
            </span>
          ) : null}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={() => toggleWishlist(product)}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition ${
            wished
              ? 'bg-forest text-gold'
              : 'bg-white/90 text-espresso/75 hover:bg-forest hover:text-cream dark:bg-forest-950/85 dark:text-cream'
          }`}
        >
          <Heart className={`h-4 w-4 ${wished ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-espresso/55 dark:text-gold-200/75">
          <span className="truncate">{product.category?.name || 'TeaLeaf'}</span>
          <span className="shrink-0 rounded-full bg-cream px-2 py-0.5 font-medium text-espresso/70 dark:bg-forest-800 dark:text-cream/80">
            {product.defaultWeight}
          </span>
        </div>

        <Link to={`/product/${product.slug}`}>
          <h3 className="font-serif text-[21px] font-semibold leading-snug text-espresso transition group-hover:text-forest dark:text-cream dark:group-hover:text-gold">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-espresso/65 sm:text-[13px] dark:text-cream/70">
          {product.shortDescription}
        </p>

        {/* Star rating strictly when genuine reviews exist */}
        {hasGenuineReviews && (
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-espresso/70 dark:text-cream/75">
            <Star className="h-3.5 w-3.5 fill-gold text-gold" />
            <span className="font-semibold">{product.rating.toFixed(1)}</span>
            <span className="text-espresso/50 dark:text-cream/50">
              ({product.numReviews})
            </span>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <div>
            <p className="text-lg font-semibold text-forest dark:text-gold">
              {formatINR(product.basePrice)}
            </p>
          </div>
          <button
            onClick={() => addToCart(product, product.defaultWeight, 1)}
            disabled={!inStock}
            className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-cream transition hover:bg-forest-700 disabled:cursor-not-allowed disabled:opacity-45 sm:px-4 dark:bg-gold dark:text-espresso-900 dark:hover:bg-gold-300"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{inStock ? 'Add' : 'Sold Out'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
