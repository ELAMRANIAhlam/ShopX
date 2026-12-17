import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Loader2, AlertCircle, MapPin, Wallet, CreditCard, ArrowLeft, CheckCircle2 } from 'lucide-react';

const FALLBACK_IMG = '/placeholder.png';
const SHIPPING_COST = 30; // ADAPT
const FREE_SHIPPING_THRESHOLD = 500; // ADAPT

const PAYMENT_METHODS = [
  { id: 'cod', label: 'Paiement à la livraison', icon: Wallet, description: 'Payez en espèces à la réception de votre commande.' },
  { id: 'card', label: 'Carte bancaire', icon: CreditCard, description: 'Paiement sécurisé par carte (simulation).' }, // ADAPT: intégration réelle (Stripe, CMI...)
];

const Checkout = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { cartItems = [], clearCart } = useCart();

  const [shippingInfo, setShippingInfo] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    if (cartItems.length === 0) {
      navigate('/cart', { replace: true });
    }
  }, [isAuthenticated, cartItems.length, navigate]);

  useEffect(() => {
    if (user) {
      setShippingInfo((prev) => ({
        ...prev,
        fullName: user.fullName || user.name || prev.fullName,
        phone: user.phone || prev.phone,
        address: user.address || prev.address,
      }));
    }
  }, [user]);

  const subtotal = cartItems.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = subtotal + shipping;

  const handleChange = (e) => {
    setShippingInfo({ ...shippingInfo, [e.target.name]: e.target.value });
    setError('');
  };

  const validate = () => {
    const { fullName, phone, address, city, postalCode } = shippingInfo;
    if (!fullName.trim() || !phone.trim() || !address.trim() || !city.trim() || !postalCode.trim()) {
      return 'Veuillez remplir toutes les informations de livraison.';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      // ADAPT: structure exacte attendue par votre endpoint /orders
      const payload = {
        items: cartItems.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
          price: item.price,
        })),
        shippingAddress: shippingInfo,
        paymentMethod,
        subtotal,
        shippingCost: shipping,
        total,
      };

      const { data } = await api.post('/api/orders', payload);
      clearCart();

      const orderId = data?.id ?? data?.orderId; // ADAPT
      navigate(orderId ? `/orders/${orderId}` : '/orders', {
        state: { orderSuccess: true },
      });
    } catch (err) {
      setError(err?.response?.data?.message || 'Impossible de finaliser la commande. Veuillez réessayer.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return null; // redirection en cours via useEffect
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/cart" className="inline-flex items-center gap-2 text-sm font-medium text-cyan-600 hover:text-cyan-700 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Retour au panier
      </Link>

      <h1 className="text-2xl font-bold text-slate-900 mb-6">Finaliser la commande</h1>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8">
        <div className="space-y-6">
          {/* Shipping */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-cyan-600" />
              <h2 className="text-lg font-semibold text-slate-900">Adresse de livraison</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Nom complet</label>
                <input
                  name="fullName"
                  value={shippingInfo.fullName}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Adresse</label>
                <input
                  name="address"
                  value={shippingInfo.address}
                  onChange={handleChange}
                  placeholder="Rue, numéro, quartier..."
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Ville</label>
                <input
                  name="city"
                  value={shippingInfo.city}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Code postal</label>
                <input
                  name="postalCode"
                  value={shippingInfo.postalCode}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Téléphone</label>
                <input
                  name="phone"
                  value={shippingInfo.phone}
                  onChange={handleChange}
                  placeholder="+212 6XX XXX XXX"
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
                />
              </div>
            </div>
          </div>

          {/* Payment */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Wallet className="w-5 h-5 text-cyan-600" />
              <h2 className="text-lg font-semibold text-slate-900">Mode de paiement</h2>
            </div>

            <div className="space-y-3">
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon;
                return (
                  <label
                    key={method.id}
                    className={`flex items-start gap-3 border rounded-xl p-4 cursor-pointer transition ${
                      paymentMethod === method.id ? 'border-cyan-500 bg-cyan-50/50' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={paymentMethod === method.id}
                      onChange={() => setPaymentMethod(method.id)}
                      className="mt-1 accent-cyan-600"
                    />
                    <Icon className="w-5 h-5 text-slate-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-slate-800">{method.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{method.description}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Order summary */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 h-fit lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Votre commande</h2>

          <div className="space-y-3 max-h-64 overflow-y-auto mb-4 pr-1">
            {cartItems.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <img
                  src={item.image || item.imageUrl || FALLBACK_IMG}
                  alt={item.name}
                  className="w-12 h-12 rounded-lg object-cover bg-slate-100 flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 line-clamp-1">{item.name}</p>
                  <p className="text-xs text-slate-500">Qté : {item.quantity}</p>
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  {(Number(item.price) * item.quantity).toFixed(2)} MAD
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm border-t border-slate-100 pt-4">
            <div className="flex justify-between text-slate-600">
              <span>Sous-total</span>
              <span>{subtotal.toFixed(2)} MAD</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Livraison</span>
              <span>{shipping === 0 ? 'Gratuite' : `${shipping.toFixed(2)} MAD`}</span>
            </div>
          </div>

          <div className="flex justify-between items-center border-t border-slate-100 mt-3 pt-3 mb-6">
            <span className="font-semibold text-slate-900">Total</span>
            <span className="text-xl font-bold text-slate-900">{total.toFixed(2)} MAD</span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-400 text-white font-medium rounded-lg py-3 text-sm transition"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            {submitting ? 'Traitement...' : 'Confirmer la commande'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
