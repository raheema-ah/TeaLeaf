import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useConfig } from './ConfigContext';
import { useToast } from './ToastContext';

const CartContext = createContext();
const GUEST_CART_KEY = 'tealeaf_guest_cart';

const readGuestCart = () => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeGuestCart = (items) => {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const { config } = useConfig();
  const { showToast } = useToast();

  const [cart, setCart] = useState({
    items: [],
    subtotal: 0,
    shippingCharge: 0,
    total: 0,
    freeShippingThreshold: config.freeShippingThreshold,
    itemCount: 0,
  });
  const [loading, setLoading] = useState(false);

  const computeGuestSummary = useCallback(
    (items) => {
      const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
      const shippingCharge =
        subtotal <= 0
          ? 0
          : subtotal >= config.freeShippingThreshold
          ? 0
          : config.standardShippingCharge;
      const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
      return {
        items,
        subtotal,
        shippingCharge,
        total: subtotal + shippingCharge,
        freeShippingThreshold: config.freeShippingThreshold,
        itemCount,
      };
    },
    [config.freeShippingThreshold, config.standardShippingCharge]
  );

  const syncCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(computeGuestSummary(readGuestCart()));
      return;
    }

    setLoading(true);
    try {
      const guestItems = readGuestCart();
      if (guestItems.length > 0) {
        const { data } = await api.post('/cart/merge', {
          items: guestItems.map((i) => ({
            productId: i.product._id,
            weight: i.weight,
            quantity: i.quantity,
          })),
        });
        localStorage.removeItem(GUEST_CART_KEY);
        setCart(data);
      } else {
        const { data } = await api.get('/cart');
        setCart(data);
      }
    } catch {
      // Keep current cart state if API temporarily unavailable
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, computeGuestSummary]);

  useEffect(() => {
    syncCart();
  }, [user?._id, syncCart]);

  const addToCart = async (product, weight, quantity = 1) => {
    const chosenWeight = weight || product.defaultWeight;
    const variant = product.variants?.find((v) => v.weight === chosenWeight);
    const unitPrice = variant ? variant.price : product.basePrice;
    const availableStock = variant ? variant.stock : product.stock;

    if (availableStock <= 0) {
      showToast('This variant is currently out of stock.', 'error');
      return false;
    }

    if (isAuthenticated) {
      try {
        const { data } = await api.post('/cart', {
          productId: product._id,
          weight: chosenWeight,
          quantity,
        });
        setCart(data);
        showToast(`${product.name} (${chosenWeight}) added to your bag.`);
        return true;
      } catch (err) {
        showToast(err.message, 'error');
        return false;
      }
    } else {
      const items = readGuestCart();
      const idx = items.findIndex(
        (i) => i.product._id === product._id && i.weight === chosenWeight
      );
      if (idx > -1) {
        items[idx].quantity = Math.min(availableStock, 25, items[idx].quantity + quantity);
        items[idx].unitPrice = unitPrice;
        items[idx].lineTotal = items[idx].unitPrice * items[idx].quantity;
      } else {
        items.push({
          _id: `${product._id}::${chosenWeight}`,
          product: {
            _id: product._id,
            name: product.name,
            slug: product.slug,
            image: product.images?.[0] || '/images/assam-tea.jpg',
            images: product.images || [],
            variants: product.variants || [],
            defaultWeight: product.defaultWeight,
            basePrice: product.basePrice,
          },
          weight: chosenWeight,
          quantity: Math.min(availableStock, quantity),
          unitPrice,
          availableStock,
          lineTotal: unitPrice * Math.min(availableStock, quantity),
        });
      }
      writeGuestCart(items);
      setCart(computeGuestSummary(items));
      showToast(`${product.name} (${chosenWeight}) added to your bag.`);
      return true;
    }
  };

  const updateCartItem = async (itemId, updates) => {
    if (isAuthenticated) {
      try {
        const { data } = await api.put(`/cart/${itemId}`, updates);
        setCart(data);
      } catch (err) {
        showToast(err.message, 'error');
      }
    } else {
      let items = readGuestCart();
      const target = items.find((i) => i._id === itemId);
      if (!target) return;

      const nextWeight = updates.weight || target.weight;
      const variant = target.product.variants?.find((v) => v.weight === nextWeight);
      const unitPrice = variant ? variant.price : target.product.basePrice;
      const maxStock = variant ? variant.stock : target.availableStock || 25;
      const nextQty = Math.max(
        1,
        Math.min(maxStock, 25, updates.quantity !== undefined ? updates.quantity : target.quantity)
      );

      if (nextWeight !== target.weight) {
        const dup = items.find(
          (i) => i._id !== itemId && i.product._id === target.product._id && i.weight === nextWeight
        );
        if (dup) {
          dup.quantity = Math.min(maxStock, 25, dup.quantity + nextQty);
          dup.lineTotal = dup.unitPrice * dup.quantity;
          items = items.filter((i) => i._id !== itemId);
        } else {
          target._id = `${target.product._id}::${nextWeight}`;
          target.weight = nextWeight;
          target.unitPrice = unitPrice;
          target.availableStock = maxStock;
          target.quantity = nextQty;
          target.lineTotal = unitPrice * nextQty;
        }
      } else {
        target.quantity = nextQty;
        target.lineTotal = unitPrice * nextQty;
      }

      writeGuestCart(items);
      setCart(computeGuestSummary(items));
    }
  };

  const removeCartItem = async (itemId) => {
    if (isAuthenticated) {
      try {
        const { data } = await api.delete(`/cart/${itemId}`);
        setCart(data);
        showToast('Item removed from your bag.', 'info');
      } catch (err) {
        showToast(err.message, 'error');
      }
    } else {
      const items = readGuestCart().filter((i) => i._id !== itemId);
      writeGuestCart(items);
      setCart(computeGuestSummary(items));
      showToast('Item removed from your bag.', 'info');
    }
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      try {
        const { data } = await api.delete('/cart');
        setCart(data);
      } catch {
        // Ignore
      }
    } else {
      localStorage.removeItem(GUEST_CART_KEY);
      setCart(computeGuestSummary([]));
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        addToCart,
        updateCartItem,
        removeCartItem,
        clearCart,
        syncCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
