import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api'; // ADAPT: chemin vers votre instance axios
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlist([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      // ADAPT: endpoint réel de votre backend
      const { data } = await api.get('/api/wishlist');
      setWishlist(Array.isArray(data) ? data : data?.items || data?.content || []);
    } catch (err) {
      setError('Impossible de charger la liste de souhaits.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const getProductId = (item) => item.productId ?? item.id ?? item.product?.id;

  const isInWishlist = useCallback(
    (productId) => wishlist.some((item) => getProductId(item) === productId),
    [wishlist]
  );

  const addToWishlist = async (productId) => {
    try {
      // ADAPT: endpoint réel
      const { data } = await api.post(`/api/wishlist/${productId}`);
      setWishlist((prev) => prev.some((item) => getProductId(item) === productId) ? prev : [...prev, data || { productId }]);
    } catch (err) {
      setError("Impossible d'ajouter à la liste de souhaits.");
      throw err;
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      // ADAPT: endpoint réel
      await api.delete(`/api/wishlist/${productId}`);
      setWishlist((prev) => prev.filter((item) => getProductId(item) !== productId));
    } catch (err) {
      setError('Impossible de retirer de la liste de souhaits.');
      throw err;
    }
  };

  const toggleWishlist = async (productId) => {
    if (isInWishlist(productId)) {
      await removeFromWishlist(productId);
    } else {
      await addToWishlist(productId);
    }
  };

  return (
    <WishlistContext.Provider
      value={{ wishlist, loading, error, fetchWishlist, isInWishlist, addToWishlist, removeFromWishlist, toggleWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist doit être utilisé dans un WishlistProvider');
  return context;
};

export default WishlistContext;
