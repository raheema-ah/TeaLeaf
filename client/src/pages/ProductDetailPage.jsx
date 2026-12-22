import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  CheckCircle2,
  AlertTriangle,
  Coffee,
  Leaf,
  ChevronRight,
} from 'lucide-react';
import api, { formatINR, resolveImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import SEO from '../components/SEO';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedWeight, setSelectedWeight] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    const loadProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/products/${id}`);
        if (!active) return;
        setProduct(data.product);
        setReviews(data.reviews || []);
        setRelated(data.relatedProducts || []);
        setSelectedImage(0);
        setSelectedWeight(
          data.product.defaultWeight || data.product.variants?.[0]?.weight || ''
        );
        setQuantity(1);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProduct();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Loader text="Loading product details..." />;
  if (error || !product) {
    return (
      <div className="container-lux py-20">
        <EmptyState
          title="Product not found"
          description={error || 'This product may have been moved or removed.'}
          actionLabel="Explore Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const variants = product.variants?.length
    ? product.variants
    : [{ weight: product.defaultWeight, price: product.basePrice, stock: product.stock }];
  const activeVariant = variants.find((v) => v.weight === selectedWeight) || variants[0];
  const currentPrice = activeVariant.price;
  const currentStock = activeVariant.stock;
  const inStock = currentStock > 0;
  const wished = isInWishlist(product._id);

  const handleAddToCart = async () => {
    await addToCart(product, activeVariant.weight, quantity);
  };

  const handleBuyNow = async () => {
    const ok = await addToCart(product, activeVariant.weight, quantity);
    if (ok) navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/products/${product._id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment,
      });
      showToast(data.message);
      setReviewComment('');
      // Refresh reviews cleanly
      const refreshed = await api.get(`/products/${product.slug}`);
      setProduct(refreshed.data.product);
      setReviews(refreshed.data.reviews || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.shortDescription,
    image: product.images.map(resolveImageUrl),
    brand: { '@type': 'Brand', name: 'TeaLeaf' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: currentPrice,
      availability: inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
    ...(product.numReviews > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.numReviews,
          },
        }
      : {}),
  };

  return (
    <>
      <SEO
        title={product.name}
        description={product.shortDescription}
        image={resolveImageUrl(product.images?.[0])}
        structuredData={structuredData}
      />

      <div className="container-lux py-10 sm:py-14">
        {/* Breadcrumb */}
        <nav className="mb-8 flex flex-wrap items-center gap-2 text-xs text-espresso/60 dark:text-cream/60">
          <Link to="/" className="hover:text-forest dark:hover:text-gold">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/shop" className="hover:text-forest dark:hover:text-gold">Shop</Link>
          {product.category && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                to={`/shop?category=${product.category.slug}`}
                className="hover:text-forest dark:hover:text-gold"
              >
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-espresso dark:text-cream">{product.name}</span>
        </nav>

        {/* Main 2-column layout */}
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Images */}
          <div className="space-y-4">
            <div className="aspect-square overflow-hidden rounded-3xl border border-espresso/[0.06] bg-white shadow-card dark:border-cream/10 dark:bg-forest-900">
              <img
                src={resolveImageUrl(product.images?.[selectedImage] || product.images?.[0])}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>

            {product.images?.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      selectedImage === idx
                        ? 'border-forest dark:border-gold'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={resolveImageUrl(img)}
                      alt={`${product.name} view ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Purchase */}
          <div className="flex flex-col">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 dark:text-gold">
              {product.category?.name || 'TeaLeaf'}
              {product.origin ? ` · ${product.origin}` : ''}
            </p>
            <h1 className="mt-2 font-serif text-4xl font-medium text-forest sm:text-5xl dark:text-cream">
              {product.name}
            </h1>

            {product.numReviews > 0 && (
              <div className="mt-3 flex items-center gap-2 text-sm">
                <div className="flex items-center gap-0.5 text-gold">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < Math.round(product.rating) ? 'fill-gold' : 'opacity-30'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-semibold text-espresso dark:text-cream">
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-espresso/55 dark:text-cream/60">
                  ({product.numReviews} review{product.numReviews === 1 ? '' : 's'})
                </span>
              </div>
            )}

            <p className="mt-5 text-3xl font-semibold text-forest dark:text-gold">
              {formatINR(currentPrice)}
            </p>
            <p className="mt-1 text-xs text-espresso/55 dark:text-cream/60">
              Demonstration price · Inclusive of applicable taxes where stated
            </p>

            <p className="mt-5 text-sm leading-relaxed text-espresso/80 sm:text-base dark:text-cream/80">
              {product.description}
            </p>

            {/* Tasting Notes */}
            {product.tastingNotes?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {product.tastingNotes.map((note) => (
                  <span
                    key={note}
                    className="rounded-full bg-forest/10 px-3 py-1 text-xs font-medium text-forest dark:bg-gold/15 dark:text-gold-200"
                  >
                    {note}
                  </span>
                ))}
              </div>
            )}

            {/* Weight Selector */}
            <div className="mt-7">
              <label className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.14em] text-espresso/75 dark:text-cream/80">
                Select Weight / Pack Size
              </label>
              <div className="flex flex-wrap gap-2.5">
                {variants.map((variant) => {
                  const selected = variant.weight === activeVariant.weight;
                  const out = variant.stock <= 0;
                  return (
                    <button
                      key={variant.weight}
                      type="button"
                      onClick={() => {
                        setSelectedWeight(variant.weight);
                        setQuantity(1);
                      }}
                      className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                        selected
                          ? 'border-forest bg-forest text-cream dark:border-gold dark:bg-gold dark:text-espresso-900'
                          : 'border-espresso/20 bg-white text-espresso hover:border-forest dark:border-cream/20 dark:bg-forest-900 dark:text-cream'
                      } ${out ? 'opacity-50 line-through' : ''}`}
                    >
                      {variant.weight}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stock Indicator */}
            <div className="mt-5 flex items-center gap-2 text-sm">
              {inStock ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-forest dark:text-gold" />
                  <span className="font-medium text-forest dark:text-gold-200">
                    In Stock ({currentStock} available)
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <span className="font-medium text-red-600 dark:text-red-400">
                    Currently Out of Stock
                  </span>
                </>
              )}
            </div>

            {/* Quantity & CTA Buttons */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="inline-flex h-12 items-center justify-between rounded-full border border-espresso/20 bg-white px-2 sm:w-36 dark:border-cream/20 dark:bg-forest-900">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-espresso hover:bg-forest/10 dark:text-cream"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, currentStock), 25, q + 1))
                  }
                  aria-label="Increase quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-espresso hover:bg-forest/10 dark:text-cream"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={!inStock}
                className="btn-primary h-12 flex-1"
              >
                <ShoppingBag className="h-4 w-4" />
                Add to Cart
              </button>

              <button
                onClick={() => toggleWishlist(product)}
                aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition ${
                  wished
                    ? 'border-forest bg-forest text-gold'
                    : 'border-espresso/20 bg-white text-espresso hover:border-forest dark:border-cream/20 dark:bg-forest-900 dark:text-cream'
                }`}
              >
                <Heart className={`h-5 w-5 ${wished ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              onClick={handleBuyNow}
              disabled={!inStock}
              className="btn-gold mt-3 h-12 w-full"
            >
              Buy Now
            </button>

            {/* Ingredients & Preparation */}
            <div className="mt-9 grid gap-4 border-t border-espresso/10 pt-8 sm:grid-cols-2 dark:border-cream/10">
              {product.ingredients && (
                <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-forest-900">
                  <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-forest dark:text-cream">
                    <Leaf className="h-4 w-4 text-gold" /> Ingredients
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-espresso/75 dark:text-cream/75">
                    {product.ingredients}
                  </p>
                </div>
              )}
              {product.preparationInstructions && (
                <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-forest-900">
                  <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-forest dark:text-cream">
                    <Coffee className="h-4 w-4 text-gold" /> How to Prepare
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-espresso/75 dark:text-cream/75">
                    {product.preparationInstructions}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Customer Reviews */}
        <section className="mt-20 border-t border-espresso/10 pt-14 dark:border-cream/10">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="font-serif text-3xl font-medium text-forest sm:text-4xl dark:text-cream">
                Customer Reviews ({reviews.length})
              </h2>
              {reviews.length === 0 ? (
                <p className="mt-4 text-sm text-espresso/65 dark:text-cream/70">
                  No reviews yet. Be the first customer to share your tasting impression of{' '}
                  {product.name}.
                </p>
              ) : (
                <div className="mt-6 space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="card-surface p-5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-espresso dark:text-cream">{rev.name}</p>
                        <div className="flex items-center gap-0.5 text-gold">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < rev.rating ? 'fill-gold' : 'opacity-25'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-espresso/75 dark:text-cream/75">
                        {rev.comment}
                      </p>
                      <p className="mt-2 text-[11px] text-espresso/45 dark:text-cream/45">
                        {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="card-surface p-6">
                <h3 className="font-serif text-2xl font-medium text-forest dark:text-cream">
                  Write a Review
                </h3>
                {!isAuthenticated ? (
                  <p className="mt-3 text-sm text-espresso/70 dark:text-cream/70">
                    Please{' '}
                    <Link to="/login" className="font-semibold text-forest underline dark:text-gold">
                      sign in
                    </Link>{' '}
                    to submit a customer review.
                  </p>
                ) : (
                  <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                        Rating
                      </label>
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            aria-label={`Rate ${star} star`}
                            className="p-1"
                          >
                            <Star
                              className={`h-6 w-6 transition ${
                                star <= reviewRating
                                  ? 'fill-gold text-gold'
                                  : 'text-espresso/25 dark:text-cream/25'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                        Your Review
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Share what you liked about the aroma, flavour, or brewing..."
                        className="input-lux"
                      />
                    </div>
                    <button type="submit" disabled={submittingReview} className="btn-primary w-full">
                      {submittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-espresso/10 pt-14 dark:border-cream/10">
            <h2 className="mb-8 font-serif text-3xl font-medium text-forest sm:text-4xl dark:text-cream">
              You May Also Enjoy
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
