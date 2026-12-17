import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";

/* ─── Status config ──────────────────────────────────────────────── */
const STATUS = {
  pending:    { label: "En attente",  color: "bg-amber-100 text-amber-700 ring-amber-200",     step: 0 },
  processing: { label: "En cours",    color: "bg-blue-100 text-blue-700 ring-blue-200",        step: 1 },
  shipped:    { label: "Expédiée",    color: "bg-indigo-100 text-indigo-700 ring-indigo-200",  step: 2 },
  delivered:  { label: "Livrée",      color: "bg-emerald-100 text-emerald-700 ring-emerald-200", step: 3 },
  cancelled:  { label: "Annulée",     color: "bg-red-100 text-red-700 ring-red-200",           step: -1 },
};

const STEPS = [
  { key: "pending",    icon: "🛒", label: "Commande reçue" },
  { key: "processing", icon: "⚙️",  label: "Préparation"    },
  { key: "shipped",    icon: "📦", label: "Expédiée"       },
  { key: "delivered",  icon: "✅", label: "Livrée"         },
];

/* ─── Helpers ────────────────────────────────────────────────────── */
const fmt = (n) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n ?? 0);

const fmtDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("fr-FR", {
        day: "2-digit", month: "long", year: "numeric",
        hour: "2-digit", minute: "2-digit",
      })
    : "—";

/* ─── Sub-components ─────────────────────────────────────────────── */
function StatusBadge({ status }) {
  const cfg = STATUS[status] ?? { label: status, color: "bg-gray-100 text-gray-600 ring-gray-200" };
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ring-1 ${cfg.color}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      {cfg.label}
    </span>
  );
}

function ProgressTracker({ status }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-2xl p-4">
        <span className="text-2xl">❌</span>
        <div>
          <p className="text-sm font-semibold text-red-700">Commande annulée</p>
          <p className="text-xs text-red-400">Cette commande a été annulée et ne sera pas traitée.</p>
        </div>
      </div>
    );
  }

  const currentStep = STATUS[status]?.step ?? 0;

  return (
    <div className="relative">
      {/* Track line */}
      <div className="absolute top-5 left-5 right-5 h-0.5 bg-gray-100" style={{ zIndex: 0 }}>
        <div
          className="h-full bg-indigo-500 transition-all duration-700"
          style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}
        />
      </div>

      <div className="relative flex justify-between" style={{ zIndex: 1 }}>
        {STEPS.map((step, i) => {
          const done    = i <= currentStep;
          const current = i === currentStep;
          return (
            <div key={step.key} className="flex flex-col items-center gap-1.5 w-1/4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-base border-2 transition-all duration-300 ${
                done
                  ? "bg-indigo-600 border-indigo-600 shadow-lg shadow-indigo-200"
                  : "bg-white border-gray-200"
              } ${current ? "ring-4 ring-indigo-100" : ""}`}>
                {done ? (
                  i < currentStep ? (
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <span>{step.icon}</span>
                  )
                ) : (
                  <span className="text-gray-300 text-sm">{i + 1}</span>
                )}
              </div>
              <span className={`text-xs font-medium text-center leading-tight ${done ? "text-indigo-700" : "text-gray-400"}`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function InfoBlock({ label, children }) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
      <div className="text-sm text-gray-700 leading-relaxed">{children}</div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
      <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
      {children}
    </div>
  );
}

function OrderItem({ item }) {
  const price    = item.price ?? item.product?.price ?? 0;
  const subtotal = price * (item.quantity ?? 1);

  return (
    <div className="flex gap-3 items-center">
      <div className="w-14 h-14 rounded-xl bg-gray-50 border border-gray-100 overflow-hidden flex-shrink-0">
        {item.product?.images?.[0] ? (
          <img
            src={item.product.images[0]}
            alt={item.product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300 text-xl">📦</div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">
          {item.product?.name ?? "Produit supprimé"}
        </p>
        <p className="text-xs text-gray-400">
          {fmt(price)} × {item.quantity ?? 1}
        </p>
      </div>
      <p className="text-sm font-semibold text-gray-900 flex-shrink-0">{fmt(subtotal)}</p>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 bg-gray-100 rounded-xl w-48" />
      <div className="h-28 bg-gray-100 rounded-2xl" />
      <div className="h-48 bg-gray-100 rounded-2xl" />
      <div className="h-32 bg-gray-100 rounded-2xl" />
    </div>
  );
}

/* ─── Admin panel (visible si isAdmin) ──────────────────────────── */
function AdminStatusPanel({ orderId, currentStatus, token, onUpdate }) {
  const [value,   setValue]   = useState(currentStatus);
  const [saving,  setSaving]  = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSave = async () => {
    if (value === currentStatus) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: value }),
      });
      if (!res.ok) throw new Error();
      setSuccess(true);
      onUpdate(value);
      setTimeout(() => setSuccess(false), 2500);
    } catch {
      alert("Échec de la mise à jour du statut.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
      <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider mb-3">⚡ Panneau admin</p>
      <div className="flex gap-3 items-center">
        <select
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="flex-1 text-sm border border-amber-200 bg-white rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
        >
          {Object.entries(STATUS).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
        <button
          onClick={handleSave}
          disabled={saving || value === currentStatus}
          className="px-4 py-2 text-sm font-semibold rounded-xl bg-amber-500 text-white hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {saving ? "…" : success ? "✓ Sauvegardé" : "Mettre à jour"}
        </button>
      </div>
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────────────── */
export default function OrderDetails() {
  const { id }         = useParams();
  const { token, user } = useAuth();
  const navigate        = useNavigate();

  const [order,   setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchOrder = async () => {
      setLoading(true);
      setError(null);
      try {
        const endpoint = user?.isAdmin
          ? `/api/orders/${id}`
          : `/api/orders/my-orders/${id}`;

        const { data } = await api.get(endpoint, { signal: controller.signal });
        setOrder(data);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
    return () => controller.abort();
  }, [id, token, user?.isAdmin]);

  const shipping    = order?.shippingCost  ?? 0;
  const subtotal    = order?.totalAmount ? order.totalAmount - shipping : 0;
  const backHref    = user?.isAdmin ? "/admin/orders" : "/orders";

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-10">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 hover:text-indigo-600 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Retour
          </button>
          <span>/</span>
          <Link to={backHref} className="hover:text-indigo-600 transition-colors">
            {user?.isAdmin ? "Commandes admin" : "Mes commandes"}
          </Link>
          <span>/</span>
          <span className="text-gray-600 font-mono text-xs">
            {id?.slice(-8).toUpperCase()}
          </span>
        </div>

        {loading ? (
          <Skeleton />
        ) : error ? (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-8 text-center">
            <p className="text-2xl mb-3">⚠️</p>
            <p className="text-sm font-semibold text-red-700 mb-1">{error}</p>
            <Link to={backHref} className="text-sm text-indigo-600 font-semibold underline underline-offset-2">
              Retour aux commandes
            </Link>
          </div>
        ) : order ? (
          <div className="space-y-4">

            {/* ── Hero header ── */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                <div>
                  <p className="text-xs font-mono text-gray-400 mb-0.5">Commande #{order._id?.slice(-8).toUpperCase()}</p>
                  <h1 className="text-xl font-bold text-gray-900">Détail de la commande</h1>
                  <p className="text-xs text-gray-400 mt-0.5">{fmtDate(order.createdAt)}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>

              {/* Progress tracker */}
              <ProgressTracker status={order.status} />
            </div>

            {/* ── Admin panel ── */}
            {user?.isAdmin && (
              <AdminStatusPanel
                orderId={order._id}
                currentStatus={order.status}
                token={token}
                onUpdate={(newStatus) => setOrder((prev) => ({ ...prev, status: newStatus }))}
              />
            )}

            {/* ── Articles commandés ── */}
            <Section title={`Articles commandés (${order.items?.length ?? 0})`}>
              <div className="space-y-3 divide-y divide-gray-50">
                {order.items?.map((item, i) => (
                  <div key={i} className={i > 0 ? "pt-3" : ""}>
                    <OrderItem item={item} />
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div className="border-t border-gray-100 pt-4 space-y-1.5">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Sous-total</span>
                  <span>{fmt(subtotal)}</span>
                </div>
                {shipping > 0 && (
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Livraison</span>
                    <span>{fmt(shipping)}</span>
                  </div>
                )}
                {order.discount > 0 && (
                  <div className="flex justify-between text-sm text-emerald-600">
                    <span>Réduction</span>
                    <span>- {fmt(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-gray-900 pt-1 border-t border-gray-100 mt-1">
                  <span>Total</span>
                  <span>{fmt(order.totalAmount)}</span>
                </div>
              </div>
            </Section>

            {/* ── Livraison + Paiement ── */}
            <div className="grid sm:grid-cols-2 gap-4">
              <Section title="Adresse de livraison">
                {order.shippingAddress ? (
                  <InfoBlock label="">
                    <p className="font-medium">{order.shippingAddress.fullName}</p>
                    <p className="text-gray-500">{order.shippingAddress.street}</p>
                    <p className="text-gray-500">
                      {order.shippingAddress.postalCode} {order.shippingAddress.city}
                    </p>
                    <p className="text-gray-500">{order.shippingAddress.country}</p>
                  </InfoBlock>
                ) : (
                  <p className="text-sm text-gray-400">Non renseignée</p>
                )}
              </Section>

              <Section title="Paiement">
                <InfoBlock label="Méthode">
                  <span className="capitalize">{order.paymentMethod ?? "—"}</span>
                </InfoBlock>
                <InfoBlock label="Statut paiement">
                  <span className={order.isPaid ? "text-emerald-600 font-semibold" : "text-amber-600 font-semibold"}>
                    {order.isPaid ? `✓ Payé le ${fmtDate(order.paidAt)}` : "En attente"}
                  </span>
                </InfoBlock>
                {order.paymentResult?.id && (
                  <InfoBlock label="Référence">
                    <span className="font-mono text-xs text-gray-500">{order.paymentResult.id}</span>
                  </InfoBlock>
                )}
              </Section>
            </div>

            {/* ── Client (admin only) ── */}
            {user?.isAdmin && order.user && (
              <Section title="Client">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm flex-shrink-0">
                    {order.user.name?.[0]?.toUpperCase() ?? "?"}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{order.user.name ?? "—"}</p>
                    <p className="text-xs text-gray-400">{order.user.email ?? "—"}</p>
                  </div>
                  <Link
                    to={`/admin/users/${order.user._id}`}
                    className="ml-auto text-xs text-indigo-600 font-semibold hover:underline"
                  >
                    Voir le profil →
                  </Link>
                </div>
              </Section>
            )}

            {/* ── Notes / tracking ── */}
            {order.trackingNumber && (
              <Section title="Suivi de livraison">
                <div className="flex items-center gap-3 bg-indigo-50 rounded-xl p-3">
                  <svg className="w-5 h-5 text-indigo-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  <div>
                    <p className="text-xs text-indigo-400 font-medium">Numéro de suivi</p>
                    <p className="text-sm font-mono font-semibold text-indigo-700">{order.trackingNumber}</p>
                  </div>
                </div>
              </Section>
            )}

            {/* ── Actions ── */}
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to={backHref}
                className="flex-1 min-w-0 text-center bg-white border border-gray-200 text-gray-700 text-sm font-semibold px-5 py-2.5 rounded-xl hover:border-indigo-300 hover:text-indigo-600 transition-colors"
              >
                ← Retour
              </Link>
              {!user?.isAdmin && order.status === "delivered" && (
                <Link
                  to="/"
                  className="flex-1 min-w-0 text-center bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm shadow-indigo-200"
                >
                  Recommander
                </Link>
              )}
              {!user?.isAdmin && ["pending", "processing"].includes(order.status) && (
                <button
                  onClick={async () => {
                    if (!window.confirm("Confirmer l'annulation de cette commande ?")) return;
                    try {
                      await api.patch(`/api/orders/${order._id}/cancel`);
                      setOrder((prev) => ({ ...prev, status: "cancelled" }));
                    } catch {
                      alert("Annulation impossible. Contactez le support.");
                    }
                  }}
                  className="flex-1 min-w-0 text-center border border-red-200 text-red-600 text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-red-50 transition-colors"
                >
                  Annuler la commande
                </button>
              )}
            </div>

          </div>
        ) : null}
      </div>
    </div>
  );
}
