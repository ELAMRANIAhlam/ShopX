import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../services/api";

/* ─── STATUS CONFIG ─────────────────────────────────────── */
const STATUS_META = {
  pending:   { label: "En attente",  color: "bg-amber-100 text-amber-700 ring-amber-300",   icon: "⏳" },
  confirmed: { label: "Confirmée",   color: "bg-blue-100 text-blue-700 ring-blue-300",      icon: "✅" },
  shipped:   { label: "Expédiée",    color: "bg-purple-100 text-purple-700 ring-purple-300",icon: "🚚" },
  delivered: { label: "Livrée",      color: "bg-emerald-100 text-emerald-700 ring-emerald-300", icon: "📦" },
  cancelled: { label: "Annulée",     color: "bg-red-100 text-red-700 ring-red-300",         icon: "✕" },
};

const STATUS_FLOW = ["pending", "confirmed", "shipped", "delivered"];

/* ─── HELPERS ────────────────────────────────────────────── */
const fmt = (n) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n ?? 0);

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("fr-FR", {
        day: "2-digit", month: "long", year: "numeric",
        hour: "2-digit", minute: "2-digit",
      })
    : "—";

function StatusBadge({ status }) {
  const meta = STATUS_META[status] ?? { label: status, color: "bg-gray-100 text-gray-600 ring-gray-300" };
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ring-1 ring-inset ${meta.color}`}>
      <span>{meta.icon}</span>
      {meta.label}
    </span>
  );
}

/* ─── TIMELINE ───────────────────────────────────────────── */
function OrderTimeline({ currentStatus }) {
  const idx = STATUS_FLOW.indexOf(currentStatus);
  const isCancelled = currentStatus === "cancelled";

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Suivi de commande</h3>
      {isCancelled ? (
        <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg border border-red-200">
          <span className="text-2xl">✕</span>
          <div>
            <p className="text-sm font-semibold text-red-700">Commande annulée</p>
            <p className="text-xs text-red-500 mt-0.5">Cette commande a été annulée et ne peut plus être modifiée.</p>
          </div>
        </div>
      ) : (
        <div className="relative">
          <div className="absolute top-3 left-3 right-3 h-0.5 bg-gray-200 -z-0" />
          <div
            className="absolute top-3 left-3 h-0.5 bg-indigo-500 transition-all duration-500 -z-0"
            style={{ width: idx >= 0 ? `${(idx / (STATUS_FLOW.length - 1)) * 100}%` : "0%" }}
          />
          <div className="relative z-10 flex justify-between">
            {STATUS_FLOW.map((s, i) => {
              const done = i <= idx;
              const active = i === idx;
              const meta = STATUS_META[s];
              return (
                <div key={s} className="flex flex-col items-center gap-1.5 flex-1">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                    done
                      ? "bg-indigo-600 border-indigo-600 text-white"
                      : "bg-white border-gray-300 text-gray-400"
                  } ${active ? "ring-4 ring-indigo-100" : ""}`}>
                    {done ? "✓" : i + 1}
                  </div>
                  <span className={`text-xs font-medium text-center leading-tight ${done ? "text-indigo-700" : "text-gray-400"}`}>
                    {meta.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── SECTION CARD ───────────────────────────────────────── */
function Card({ title, children, className = "" }) {
  return (
    <div className={`bg-white rounded-xl border border-gray-200 overflow-hidden ${className}`}>
      {title && (
        <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50">
          <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}

/* ─── MAIN COMPONENT ─────────────────────────────────────── */
export default function AdminOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder]       = useState(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  /* fetch -------------------------------------------------- */
  useEffect(() => {
    const fetchOrder = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await api.get(`/api/admin/orders/${id}`);
        setOrder(data.order ?? data);
        setNewStatus((data.order ?? data).status);
      } catch (err) {
        setError(err?.response?.data?.message ?? "Impossible de charger la commande.");
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  /* update status ------------------------------------------ */
  const handleUpdateStatus = async () => {
    if (!newStatus || newStatus === order.status) return;
    setUpdating(true);
    try {
      await api.patch(`/api/admin/orders/${id}/status`, { status: newStatus });
      setOrder((prev) => ({ ...prev, status: newStatus }));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch {
      alert("Erreur lors de la mise à jour du statut.");
    } finally {
      setUpdating(false);
    }
  };

  /* ─── LOADING ─────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <svg className="w-10 h-10 animate-spin text-indigo-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <p className="text-sm text-gray-500">Chargement de la commande…</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-red-600 font-medium mb-4">{error ?? "Commande introuvable."}</p>
          <button
            onClick={() => navigate("/admin/orders")}
            className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700"
          >
            ← Retour aux commandes
          </button>
        </div>
      </div>
    );
  }

  /* derived ------------------------------------------------- */
  const orderId   = order._id ?? order.id;
  const items     = order.items ?? order.orderItems ?? [];
  const address   = order.shippingAddress ?? order.deliveryAddress ?? {};
  const customer  = order.user ?? {};
  const subtotal  = order.itemsPrice ?? items.reduce((s, i) => s + (i.price ?? 0) * (i.quantity ?? 1), 0);
  const shipping  = order.shippingPrice ?? 0;
  const tax       = order.taxPrice ?? 0;
  const total     = order.totalPrice ?? order.total ?? subtotal + shipping + tax;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <button
            onClick={() => navigate("/admin/orders")}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-gray-900 truncate">
              Commande #{String(orderId).slice(-8).toUpperCase()}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">Passée le {fmtDate(order.createdAt)}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">

        {/* Success toast */}
        {saveSuccess && (
          <div className="mb-4 flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm">
            <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Statut mis à jour avec succès.
          </div>
        )}

        {/* Timeline */}
        <div className="mb-5">
          <OrderTimeline currentStatus={order.status} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* ── LEFT COLUMN ── */}
          <div className="lg:col-span-2 space-y-5">

            {/* Items */}
            <Card title={`Articles commandés (${items.length})`}>
              <div className="divide-y divide-gray-100">
                {items.map((item, i) => {
                  const itemId = item._id ?? item.id ?? i;
                  const name   = item.name ?? item.product?.name ?? "Produit";
                  const image  = item.image ?? item.product?.image ?? item.product?.images?.[0];
                  const price  = item.price ?? item.product?.price ?? 0;
                  const qty    = item.quantity ?? item.qty ?? 1;
                  return (
                    <div key={itemId} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                      {/* Image */}
                      <div className="w-14 h-14 rounded-lg bg-gray-100 overflow-hidden shrink-0 border border-gray-200">
                        {image
                          ? <img src={image} alt={name} className="w-full h-full object-cover" />
                          : <div className="w-full h-full flex items-center justify-center text-gray-300">
                              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                        }
                      </div>
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 truncate">{name}</p>
                        {item.variant && (
                          <p className="text-xs text-gray-400 mt-0.5">{item.variant}</p>
                        )}
                        <p className="text-xs text-gray-500 mt-0.5">
                          {fmt(price)} × {qty}
                        </p>
                      </div>
                      {/* Line total */}
                      <p className="font-semibold text-gray-800 whitespace-nowrap">
                        {fmt(price * qty)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Shipping address */}
            <Card title="Adresse de livraison">
              {Object.keys(address).length ? (
                <div className="text-sm text-gray-600 space-y-1">
                  <p className="font-semibold text-gray-800">{address.fullName ?? address.name ?? customer.name}</p>
                  <p>{address.address ?? address.street}</p>
                  {address.address2 && <p>{address.address2}</p>}
                  <p>{[address.postalCode, address.city].filter(Boolean).join(" ")}</p>
                  <p>{address.country}</p>
                  {address.phone && <p className="text-gray-400">{address.phone}</p>}
                </div>
              ) : (
                <p className="text-sm text-gray-400 italic">Aucune adresse renseignée.</p>
              )}
            </Card>

            {/* Payment */}
            <Card title="Paiement">
              <div className="flex flex-wrap gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Méthode</p>
                  <p className="text-sm font-medium text-gray-800 capitalize">
                    {order.paymentMethod ?? "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Statut paiement</p>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                    order.isPaid
                      ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300"
                      : "bg-amber-100 text-amber-700 ring-1 ring-amber-300"
                  }`}>
                    {order.isPaid ? "✓ Payée" : "⏳ En attente"}
                  </span>
                </div>
                {order.paidAt && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Payée le</p>
                    <p className="text-sm text-gray-700">{fmtDate(order.paidAt)}</p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div className="space-y-5">

            {/* Update status */}
            <Card title="Modifier le statut">
              <div className="space-y-3">
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  {Object.entries(STATUS_META).map(([v, { label }]) => (
                    <option key={v} value={v}>{label}</option>
                  ))}
                </select>
                <button
                  onClick={handleUpdateStatus}
                  disabled={updating || newStatus === order.status}
                  className="w-full py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                  {updating ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      Mise à jour…
                    </>
                  ) : "Enregistrer le statut"}
                </button>
              </div>
            </Card>

            {/* Customer */}
            <Card title="Client">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-600 shrink-0">
                  {(customer.name ?? "?")[0].toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{customer.name ?? "—"}</p>
                  <p className="text-xs text-gray-400 truncate">{customer.email ?? "—"}</p>
                </div>
              </div>
              {customer._id && (
                <Link
                  to={`/admin/users/${customer._id ?? customer.id}`}
                  className="text-xs text-indigo-600 hover:underline"
                >
                  Voir le profil →
                </Link>
              )}
            </Card>

            {/* Summary */}
            <Card title="Récapitulatif">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Sous-total</span>
                  <span>{fmt(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Livraison</span>
                  <span>{shipping === 0 ? <span className="text-emerald-600 font-medium">Gratuite</span> : fmt(shipping)}</span>
                </div>
                {tax > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>TVA</span>
                    <span>{fmt(tax)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-200">
                  <span>Total</span>
                  <span>{fmt(total)}</span>
                </div>
              </div>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
}
