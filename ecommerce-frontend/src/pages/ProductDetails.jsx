import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import {
  Heart, ShoppingCart, Minus, Plus, Loader2, AlertCircle,
  ChevronRight, Star, ShieldCheck, Truck, RotateCcw, ArrowLeft,
} from 'lucide-react';

const FALLBACK_IMG = '/placeholder.png';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError('');
      setQuantity(1);
      setActiveImage(0);
      try {
        const { data } = await api.get(`/api/products/${id}`);
        setProduct(data);

        // ADAPT: endpoint produits liés selon votre backend
        if (data?.categoryId || data?.category?.id) {
          const categoryId = data.categoryId ?? data.category.id;
          const relatedRes = await api.get(`/api/products?categoryId=${categoryId}`);
          const list = relatedRes.data?.content ?? relatedRes.data ?? [];
          setRelatedProducts(list.filter((p) => p.id !== data.id).slice(0, 4));
        }
      } catch (err) {
        setError('Produit introuvable ou erreur de chargement.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const images = product?.images?.length
    ? product.images
    : [product?.image || product?.imageUrl || FALLBACK_IMG];
  const inStock = (product?.stock ?? 0) > 0;
  const inWishlist = product ? isInWishlist(product.id) : false;

  const handleQuantityChange = (delta) => {
    setQuantity((q) => {
      const next = q + delta;
      if (next < 1) return 1;
      if (product?.stock && next > product.stock) return product.stock;
      return next;
    });
  };

  const handleAddToCart = () => {
    if (!product || !inStock) return;
    addToCart(product, quantity); // ADAPT: signature addToCart(product, quantity)
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/products/${id}` } } });
      return;
    }
    setWishlistLoading(true);
    try {
      await toggleWishlist(product.id);
    } catch {
      // erreur déjà gérée dans le contexte
    } finally {
      setWishlistLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-600 animate-spin" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="inline-flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 mb-6">
          <AlertCircle className="w-4 h-4" />
          {error || 'Produit introuvable.'}
        </div>
        <div>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-medium text-cyan-600 hover:text-cyan-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-slate-500 mb-6 flex-wrap">
        <Link to="/" className="hover:text-cyan-600">Accueil</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/products" className="hover:text-cyan-600">Produits</Link>
        {(product.category?.id || product.categoryId) && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/category/${product.category?.id ?? product.categoryId}`} className="hover:text-cyan-600">
              {product.category?.name ?? 'Catégorie'}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-700 font-medium line-clamp-1">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Images */}
        <div>
          <div className="aspect-square bg-slate-100 rounded-2xl overflow-hidden mb-3">
            <img src={images[activeImage]} alt={product.name} className="w-full h-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition ${
                    activeImage === idx ? 'border-cyan-500' : 'border-transparent'
                  }`}
                >
                  <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">{product.name}</h1>

          {product.rating !== undefined && (
            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4"
                    fill={i < Math.round(product.rating) ? 'currentColor' : 'none'}
                  />
                ))}
              </div>
              <span className="text-sm text-slate-500">
                {product.rating.toFixed(1)} {product.reviewCount ? `(${product.reviewCount} avis)` : ''}
              </span>
            </div>
          )}

          <p className="text-3xl font-bold text-slate-900 mb-4">{Number(product.price).toFixed(2)} MAD</p>

          <p className="text-sm text-slate-600 leading-relaxed mb-6">{product.description}</p>

          <div className="mb-6">
            {inStock ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                En stock {product.stock !== undefined ? `(${product.stock} disponibles)` : ''}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 bg-red-50 px-3 py-1 rounded-full">
                Rupture de stock
              </span>
            )}
          </div>

          {inStock && (
            <div className="flex items-center gap-3 mb-6">
              <span className="text-sm font-medium text-slate-700">Quantité</span>
              <div className="flex items-center border border-slate-300 rounded-lg">
                <button
                  onClick={() => handleQuantityChange(-1)}
                  className="p-2.5 text-slate-500 hover:text-slate-800 transition"
                  disabled={quantity <= 1}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                <button
                  onClick={() => handleQuantityChange(1)}
                  className="p-2.5 text-slate-500 hover:text-slate-800 transition"
                  disabled={product.stock !== undefined && quantity >= product.stock}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 mb-8">
            <button
              onClick={handleAddToCart}
              disabled={!inStock}
              className="flex-1 flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium rounded-lg py-3 text-sm transition"
            >
              <ShoppingCart className="w-4 h-4" />
              {addedToCart ? 'Ajouté au panier !' : 'Ajouter au panier'}
            </button>

            <button
              onClick={handleToggleWishlist}
              disabled={wishlistLoading}
              className={`p-3 rounded-lg border transition ${
                inWishlist
                  ? 'border-red-200 bg-red-50 text-red-500'
                  : 'border-slate-300 text-slate-400 hover:text-red-500 hover:border-red-200'
              }`}
              title={inWishlist ? 'Retirer de la liste de souhaits' : 'Ajouter à la liste de souhaits'}
            >
              <Heart className="w-5 h-5" fill={inWishlist ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-100 pt-6">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Truck className="w-4 h-4 text-cyan-600" />
              Livraison rapide
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-cyan-600" />
              Paiement sécurisé
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <RotateCcw className="w-4 h-4 text-cyan-600" />
              Retours sous 14 jours
            </div>
          </div>

          {/* Specifications */}
          {product.specifications && typeof product.specifications === 'object' && (
            <div className="mt-8">
              <h2 className="text-base font-semibold text-slate-900 mb-3">Caractéristiques</h2>
              <dl className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
                {Object.entries(product.specifications).map(([key, value]) => (
                  <div key={key} className="flex justify-between px-4 py-2.5 text-sm odd:bg-slate-50">
                    <dt className="text-slate-500">{key}</dt>
                    <dd className="text-slate-800 font-medium">{String(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Produits similaires</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetails;
