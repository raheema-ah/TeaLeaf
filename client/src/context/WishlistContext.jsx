import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext();
const GUEST_WISHLIST_KEY = 'tealeaf_guest_wishlist';

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const [wishlist, setWishlist] = useState([]);

  const loadWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      try {
        const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
        setWishlist(raw ? JSON.parse(raw) : []);
      } catch {
        setWishlist([]);
      }
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      setWishlist(data.products || []);
    } catch {
      // Keep current list on transient error
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadWishlist();
  }, [user?._id, loadWishlist]);

  const isInWishlist = (productId) =>
    wishlist.some((item) => item._id === productId);

  const toggleWishlist = async (product) => {
    if (isAuthenticated) {
      try {
        const { data } = await api.post('/wishlist/toggle', { productId: product._id });
        setWishlist(data.products || []);
        showToast(data.message, data.added ? 'success' : 'info');
      } catch (err) {
        showToast(err.message, 'error');
      }
    } else {
      const exists = wishlist.some((p) => p._id === product._id);
      const next = exists
        ? wishlist.filter((p) => p._id !== product._id)
        : [product, ...wishlist];
      setWishlist(next);
      localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
      showToast(
        exists ? 'Removed from wishlist.' : 'Saved to wishlist.',
        exists ? 'info' : 'success'
      );
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlist, isInWishlist, toggleWishlist, loadWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
