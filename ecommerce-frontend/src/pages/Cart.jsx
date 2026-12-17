import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';

const FALLBACK_IMG = '/placeholder.png';
const FREE_SHIPPING_THRESHOLD = 500; // ADAPT selon votre politique de livraison
const SHIPPING_COST = 30; // ADAPT

const Cart = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  // ADAPT: noms exacts exposés par votre CartContext
  const { cartItems = [], updateQuantity, removeFromCart, clearCart } = useCart();

  const subtotal = cartItems.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = subtotal + shipping;

  const handleQuantityChange = (item, delta) => {
    const newQty = item.quantity + delta;
    if (newQty < 1) return;
    if (item.stock !== undefined && newQty > item.stock) return;
    updateQuantity(item.itemId ?? item.id, newQty);
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="flex flex-col items-center">
          <ShoppingBag className="w-14 h-14 text-slate-300 mb-4" />
          <h1 className="text-xl font-bold text-slate-900 mb-2">Votre panier est vide</h1>
          <p className="text-sm text-slate-500 mb-6 max-w-sm">
            Parcourez notre catalogue et ajoutez des articles à votre panier pour commencer vos achats.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white font-medium rounded-lg px-5 py-2.5 text-sm transition"
          >
            Découvrir nos produits
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Mon panier</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8">
        {/* Items */}
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {cartItems.map((item) => (
            <div key={item.id} className="flex items-center gap-4 p-4 sm:p-5">
              <Link to={`/products/${item.id}`} className="flex-shrink-0">
                <img
                  src={item.image || item.imageUrl || FALLBACK_IMG}
                  alt={item.name}
                  className="w-20 h-20 rounded-lg object-cover bg-slate-100"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.id}`} className="font-medium text-slate-800 hover:text-cyan-600 transition line-clamp-1">
                  {item.name}
                </Link>
                <p className="text-sm text-slate-500 mt-1">{Number(item.price).toFixed(2)} MAD</p>

                <div className="flex items-center gap-3 mt-3">
                  <div className="flex items-center border border-slate-300 rounded-lg">
                    <button
                      onClick={() => handleQuantityChange(item, -1)}
                      disabled={item.quantity <= 1}
                      className="p-2 text-slate-500 hover:text-slate-800 disabled:opacity-40 transition"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(item, 1)}
                      disabled={item.stock !== undefined && item.quantity >= item.stock}
                      className="p-2 text-slate-500 hover:text-slate-800 disabled:opacity-40 transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                      onClick={() => removeFromCart(item.itemId ?? item.id)}
                    className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Retirer
                  </button>
                </div>
              </div>

              <div className="text-right">
                <p className="font-semibold text-slate-900">
                  {(Number(item.price) * item.quantity).toFixed(2)} MAD
                </p>
              </div>
            </div>
          ))}

          <div className="p-4 sm:p-5 flex items-center justify-between">
            <Link to="/products" className="inline-flex items-center gap-2 text-sm font-medium text-cyan-600 hover:text-cyan-700">
              <ArrowLeft className="w-4 h-4" />
              Continuer mes achats
            </Link>
            <button
              onClick={clearCart}
              className="text-sm font-medium text-slate-500 hover:text-red-500 transition"
            >
              Vider le panier
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 h-fit lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Récapitulatif</h2>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Sous-total</span>
              <span>{subtotal.toFixed(2)} MAD</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Livraison</span>
              <span>{shipping === 0 ? 'Gratuite' : `${shipping.toFixed(2)} MAD`}</span>
            </div>
            {shipping > 0 && (
              <p className="text-xs text-slate-400">
                Livraison gratuite à partir de {FREE_SHIPPING_THRESHOLD} MAD d'achat.
              </p>
            )}
          </div>

          <div className="flex justify-between items-center border-t border-slate-100 mt-4 pt-4 mb-6">
            <span className="font-semibold text-slate-900">Total</span>
            <span className="text-xl font-bold text-slate-900">{total.toFixed(2)} MAD</span>
          </div>

          <button
            onClick={handleCheckout}
            className="w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white font-medium rounded-lg py-3 text-sm transition"
          >
            Passer la commande
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
