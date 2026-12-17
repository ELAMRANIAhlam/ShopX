import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, Loader2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext'; // ADAPT: hook existant

const WishlistPage = () => {
  const { wishlist, loading, error, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart(); // ADAPT: signature addToCart(product, qty)

  const handleRemove = async (productId) => {
    try {
      await removeFromWishlist(productId);
    } catch {
      // erreur déjà gérée dans le contexte
    }
  };

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Heart className="w-6 h-6 text-cyan-600" />
        <h1 className="text-2xl font-bold text-slate-900">Ma liste de souhaits</h1>
        {wishlist.length > 0 && (
          <span className="text-sm text-slate-500">
            ({wishlist.length} article{wishlist.length > 1 ? 's' : ''})
          </span>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3">
          {error}
        </div>
      )}

      {wishlist.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-20 bg-white rounded-2xl border border-slate-200">
          <Heart className="w-12 h-12 text-slate-300 mb-4" />
          <h2 className="text-lg font-semibold text-slate-700 mb-1">Votre liste de souhaits est vide</h2>
          <p className="text-sm text-slate-500 mb-6 max-w-sm">
            Parcourez nos produits et ajoutez vos articles préférés en cliquant sur l'icône cœur.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white font-medium rounded-lg px-5 py-2.5 text-sm transition"
          >
            Découvrir nos produits
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {wishlist.map((item) => {
            // ADAPT: adaptez selon la forme renvoyée par /wishlist (item direct ou item.product)
            const product = item.product ?? item;
            return (
              <div
                key={product.id}
                className="group relative bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition"
              >
                <button
                  onClick={() => handleRemove(product.id)}
                  className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 text-red-500 hover:bg-red-50 shadow-sm transition"
                  title="Retirer de la liste de souhaits"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <Link to={`/products/${product.id}`} className="block">
                  <div className="aspect-square bg-slate-100 overflow-hidden">
                    <img
                      src={product.image || product.imageUrl || '/placeholder.png'}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                </Link>

                <div className="p-4">
                  <Link to={`/products/${product.id}`}>
                    <h3 className="font-medium text-slate-800 line-clamp-1 hover:text-cyan-600 transition">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="text-sm text-slate-500 mt-1">
                    {product.category?.name || product.category}
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-lg font-bold text-slate-900">
                      {Number(product.price).toFixed(2)} MAD
                    </span>
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-medium rounded-lg px-3 py-2 transition"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      Ajouter
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;