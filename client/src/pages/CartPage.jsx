import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR, resolveImageUrl } from '../services/api';
import EmptyState from '../components/EmptyState';
import SEO from '../components/SEO';

export default function CartPage() {
  const { cart, updateCartItem, removeCartItem } = useCart();

  if (!cart.items.length) {
    return (
      <div className="container-lux py-20">
        <SEO title="Shopping Bag" />
        <EmptyState
          icon={ShoppingBag}
          title="Your shopping bag is empty"
          description="Discover classic Assam teas, spiced masala chai, green teas, and roasted coffee blends."
          actionLabel="Explore Collection"
          actionTo="/shop"
        />
      </div>
    );
  }

  const remainingForFreeShipping = Math.max(
    0,
    (cart.freeShippingThreshold || 499) - cart.subtotal
  );

  return (
    <>
      <SEO title="Shopping Bag" />
      <div className="container-lux py-12 sm:py-16">
        <h1 className="font-serif text-4xl font-medium text-forest sm:text-5xl dark:text-cream">
          Your Shopping Bag
        </h1>
        <p className="mt-2 text-sm text-espresso/65 dark:text-cream/70">
          {cart.itemCount} item{cart.itemCount === 1 ? '' : 's'} ready for checkout
        </p>

        {/* Free shipping indicator */}
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-gold/30 bg-white px-5 py-3.5 text-sm shadow-sm dark:bg-forest-900">
          <Truck className="h-4 w-4 shrink-0 text-gold" />
          {remainingForFreeShipping > 0 ? (
            <span className="text-espresso/80 dark:text-cream/85">
              Add <strong className="text-forest dark:text-gold">{formatINR(remainingForFreeShipping)}</strong> more to unlock complimentary shipping.
            </span>
          ) : (
            <span className="font-medium text-forest dark:text-gold">
              You have unlocked complimentary shipping on this order!
            </span>
          )}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Items */}
          <div className="space-y-4 lg:col-span-8">
            {cart.items.map((item) => {
              const variants = item.product?.variants || [];
              return (
                <div
                  key={item._id}
                  className="card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <Link
                    to={`/product/${item.product.slug}`}
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-cream-200 sm:h-28 sm:w-28"
                  >
                    <img
                      src={resolveImageUrl(item.product.image)}
                      alt={item.product.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        to={`/product/${item.product.slug}`}
                        className="font-serif text-2xl font-medium text-forest hover:text-gold dark:text-cream"
                      >
                        {item.product.name}
                      </Link>
                      <button
                        onClick={() => removeCartItem(item._id)}
                        aria-label={`Remove ${item.product.name}`}
                        className="rounded-full p-1.5 text-espresso/45 transition hover:bg-red-50 hover:text-red-600 dark:text-cream/50 dark:hover:bg-red-900/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="text-sm font-medium text-espresso/70 dark:text-cream/75">
                      {formatINR(item.unitPrice)} each
                    </p>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        {/* Weight Switcher */}
                        {variants.length > 0 && (
                          <select
                            value={item.weight}
                            aria-label="Select weight"
                            onChange={(e) =>
                              updateCartItem(item._id, { weight: e.target.value })
                            }
                            className="rounded-lg border border-espresso/15 bg-cream/60 px-2.5 py-1.5 text-xs font-medium text-espresso focus:border-forest focus:outline-none dark:border-cream/20 dark:bg-forest-800 dark:text-cream"
                          >
                            {variants.map((v) => (
                              <option key={v.weight} value={v.weight} disabled={v.stock <= 0}>
                                {v.weight} — {formatINR(v.price)}
                                {v.stock <= 0 ? ' (Sold out)' : ''}
                              </option>
                            ))}
                          </select>
                        )}

                        {/* Quantity */}
                        <div className="inline-flex items-center rounded-full border border-espresso/20 bg-white dark:border-cream/20 dark:bg-forest-800">
                          <button
                            onClick={() =>
                              updateCartItem(item._id, {
                                quantity: Math.max(1, item.quantity - 1),
                              })
                            }
                            aria-label="Decrease quantity"
                            className="px-2.5 py-1.5 text-espresso hover:text-forest dark:text-cream"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[24px] text-center text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateCartItem(item._id, { quantity: item.quantity + 1 })
                            }
                            aria-label="Increase quantity"
                            className="px-2.5 py-1.5 text-espresso hover:text-forest dark:text-cream"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-lg font-semibold text-forest dark:text-gold">
                        {formatINR(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="pt-2">
              <Link
                to="/shop"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-forest hover:text-gold dark:text-gold-200"
              >
                ← Continue Shopping
              </Link>
            </div>
          </div>

          {/* Summary */}
          <aside className="lg:col-span-4">
            <div className="card-surface sticky top-28 p-6 sm:p-7">
              <h2 className="font-serif text-3xl font-medium text-forest dark:text-cream">
                Order Summary
              </h2>
              <div className="mt-5 space-y-3 border-b border-espresso/10 pb-5 text-sm dark:border-cream/10">
                <div className="flex justify-between">
                  <span className="text-espresso/70 dark:text-cream/75">Subtotal</span>
                  <span className="font-medium">{formatINR(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-espresso/70 dark:text-cream/75">Shipping</span>
                  <span className="font-medium">
                    {cart.shippingCharge === 0 ? 'Free' : formatINR(cart.shippingCharge)}
                  </span>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between text-lg font-semibold">
                <span>Total (INR)</span>
                <span className="text-2xl text-forest dark:text-gold">
                  {formatINR(cart.total)}
                </span>
              </div>
              <Link to="/checkout" className="btn-primary mt-6 h-12 w-full">
                Proceed to Checkout <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
