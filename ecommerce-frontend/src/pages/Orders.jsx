import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";

/* ─── Status config ─────────────────────────────────────────────── */
const STATUS = {
  pending:    { label: "En attente",   color: "bg-amber-100 text-amber-700 ring-amber-200" },
  processing: { label: "En cours",     color: "bg-blue-100 text-blue-700 ring-blue-200"   },
  shipped:    { label: "Expédiée",     color: "bg-indigo-100 text-indigo-700 ring-indigo-200" },
  delivered:  { label: "Livrée",       color: "bg-emerald-100 text-emerald-700 ring-emerald-200" },
  cancelled:  { label: "Annulée",      color: "bg-red-100 text-red-700 ring-red-200"       },
};

const FILTERS = ["all", "pending", "processing", "shipped", "delivered", "cancelled"];

/* ─── Helpers ────────────────────────────────────────────────────── */
const fmt = (n) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("fr-FR", {
    day: "2-digit", month: "short", year: "numeric",
  });

/* ─── Sub-components ─────────────────────────────────────────────── */
function StatusBadge({ status }) {
  const cfg = STATUS[status] ?? { label: status, color: "bg-gray-100 text-gray-600 ring-gray-200" };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ring-1 ${cfg.color}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      {cfg.label}
    </span>
  );
}

function OrderCard({ order }) {
  const firstItem  = order.items?.[0];
  const extraCount = (order.items?.length ?? 1) - 1;

  return (
    <Link
      to={`/orders/${order._id}`}
      className="group flex flex-col sm:flex-row gap-4 bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-200"
    >
      {/* Thumbnail */}
      <div className="w-full sm:w-20 h-20 rounded-xl bg-gray-50 overflow-hidden flex-shrink-0 border border-gray-100">
        {firstItem?.product?.images?.[0] ? (
          <img
            src={firstItem.product.images[0]}
            alt={firstItem.product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M20 7l-8-4-8 4m16 0v10l-8 4m0-10L4 7m8 4v10" />
            </svg>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
          <div>
            <p className="text-xs text-gray-400 font-mono">#{order._id?.slice(-8).toUpperCase()}</p>
            <p className="text-sm font-semibold text-gray-800 truncate">
              {firstItem?.product?.name ?? "Commande"}
              {extraCount > 0 && (
                <span className="ml-1.5 text-xs text-gray-400 font-normal">+{extraCount} article{extraCount > 1 ? "s" : ""}</span>
              )}
            </p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {fmtDate(order.createdAt)}
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            {order.items?.length ?? 0} article{(order.items?.length ?? 0) > 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Total + arrow */}
      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 flex-shrink-0">
        <p className="text-base font-bold text-gray-900">{fmt(order.totalAmount)}</p>
        <svg className="w-4 h-4 text-gray-300 group-hover:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  );
}

function EmptyState({ filtered }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-20 h-20 rounded-full bg-indigo-50 flex items-center justify-center mb-5">
        <svg className="w-9 h-9 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-gray-800 mb-1">
        {filtered ? "Aucune commande trouvée" : "Pas encore de commandes"}
      </h3>
      <p className="text-sm text-gray-400 mb-6 max-w-xs">
        {filtered
          ? "Essayez un autre filtre ou statut."
          : "Vos commandes passées apparaîtront ici."}
      </p>
      {!filtered && (
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
        >
          Découvrir les produits
        </Link>
      )}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="flex gap-4 bg-white rounded-2xl border border-gray-100 p-5 shadow-sm animate-pulse">
      <div className="w-20 h-20 rounded-xl bg-gray-100 flex-shrink-0" />
      <div className="flex-1 space-y-2.5">
        <div className="h-3 bg-gray-100 rounded w-24" />
        <div className="h-4 bg-gray-100 rounded w-48" />
        <div className="h-3 bg-gray-100 rounded w-32" />
      </div>
      <div className="space-y-2 flex-shrink-0">
        <div className="h-5 bg-gray-100 rounded w-20" />
        <div className="h-3 bg-gray-100 rounded w-16 ml-auto" />
      </div>
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────────────── */
export default function Orders() {
  const { token } = useAuth();
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [filter,  setFilter]  = useState("all");
  const [search,  setSearch]  = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchOrders = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await api.get("/api/orders/my", { signal: controller.signal });
        setOrders(Array.isArray(data) ? data : data.content ?? data.orders ?? []);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
    return () => controller.abort();
  }, [token]);

  /* ── Filtering ── */
  const filtered = orders.filter((o) => {
    const matchStatus = filter === "all" || o.status === filter;
    const matchSearch =
      !search ||
      o._id?.toLowerCase().includes(search.toLowerCase()) ||
      o.items?.some((i) => i.product?.name?.toLowerCase().includes(search.toLowerCase()));
    return matchStatus && matchSearch;
  });

  const counts = FILTERS.slice(1).reduce((acc, s) => {
    acc[s] = orders.filter((o) => o.status === s).length;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="mb-8">
          <p className="text-xs font-semibold text-indigo-500 uppercase tracking-widest mb-1">Mon compte</p>
          <h1 className="text-2xl font-bold text-gray-900">Mes commandes</h1>
          {!loading && (
            <p className="text-sm text-gray-400 mt-1">
              {orders.length} commande{orders.length !== 1 ? "s" : ""} au total
            </p>
          )}
        </div>

        {/* Search */}
        <div className="relative mb-5">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Rechercher par article ou numéro…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                filter === f
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-200"
                  : "bg-white text-gray-500 border-gray-200 hover:border-indigo-300 hover:text-indigo-600"
              }`}
            >
              {f === "all" ? "Toutes" : STATUS[f]?.label ?? f}
              {f !== "all" && counts[f] > 0 && (
                <span className={`ml-1.5 ${filter === f ? "text-indigo-200" : "text-gray-400"}`}>
                  {counts[f]}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center">
            <p className="text-sm font-semibold text-red-600 mb-1">Erreur de chargement</p>
            <p className="text-sm text-red-400">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 text-sm text-red-600 font-semibold underline underline-offset-2"
            >
              Réessayer
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState filtered={filter !== "all" || !!search} />
        ) : (
          <div className="space-y-3">
            {filtered.map((order) => (
              <OrderCard key={order._id} order={order} />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
