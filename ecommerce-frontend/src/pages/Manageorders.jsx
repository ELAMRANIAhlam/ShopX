import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../services/api"; // axios instance with baseURL + token interceptor

/* ─── STATUS CONFIG ─────────────────────────────────────── */
const STATUS_META = {
  pending:    { label: "En attente",   color: "bg-amber-100 text-amber-700 ring-amber-300" },
  confirmed:  { label: "Confirmée",    color: "bg-blue-100 text-blue-700 ring-blue-300" },
  shipped:    { label: "Expédiée",     color: "bg-purple-100 text-purple-700 ring-purple-300" },
  delivered:  { label: "Livrée",       color: "bg-emerald-100 text-emerald-700 ring-emerald-300" },
  cancelled:  { label: "Annulée",      color: "bg-red-100 text-red-700 ring-red-300" },
};

const STATUS_OPTIONS = [
  { value: "", label: "Tous les statuts" },
  ...Object.entries(STATUS_META).map(([v, { label }]) => ({ value: v, label })),
];

/* ─── HELPERS ────────────────────────────────────────────── */
const fmt = (n) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n ?? 0);

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }) : "—";

function StatusBadge({ status }) {
  const meta = STATUS_META[status] ?? { label: status, color: "bg-gray-100 text-gray-600 ring-gray-300" };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset ${meta.color}`}>
      {meta.label}
    </span>
  );
}

/* ─── SKELETON ───────────────────────────────────────────── */
function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      {[...Array(7)].map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 bg-gray-200 rounded w-3/4" />
        </td>
      ))}
    </tr>
  );
}

/* ─── MAIN COMPONENT ─────────────────────────────────────── */
export default function ManageOrders() {
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  // filters & pagination
  const [search, setSearch]           = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage]               = useState(1);
  const [totalPages, setTotalPages]   = useState(1);
  const [totalCount, setTotalCount]   = useState(0);
  const LIMIT = 15;

  // inline status update
  const [updating, setUpdating] = useState(null); // orderId being updated

  /* fetch -------------------------------------------------- */
  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit: LIMIT };
      if (search.trim())  params.search = search.trim();
      if (statusFilter)   params.status = statusFilter;

      const { data } = await api.get("/api/admin/orders", { params });
      // expected: { orders: [...], total: N, pages: N }
      setOrders(data.orders ?? data);
      setTotalPages(data.pages ?? 1);
      setTotalCount(data.total ?? (data.orders ?? data).length);
    } catch (err) {
      setError(err?.response?.data?.message ?? "Impossible de charger les commandes.");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // reset page when filters change
  useEffect(() => { setPage(1); }, [search, statusFilter]);

  /* inline status update ----------------------------------- */
  const handleStatusChange = async (orderId, newStatus) => {
    setUpdating(orderId);
    try {
      await api.patch(`/api/admin/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId || o.id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch {
      alert("Erreur lors de la mise à jour du statut.");
    } finally {
      setUpdating(null);
    }
  };

  /* ─── RENDER ──────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestion des commandes</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {totalCount} commande{totalCount !== 1 ? "s" : ""} au total
            </p>
          </div>
          <button
            onClick={fetchOrders}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Actualiser
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="N° commande, client…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            />
          </div>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        {/* Table */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {["N° Commande", "Client", "Date", "Articles", "Total", "Statut", "Actions"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading
                  ? [...Array(8)].map((_, i) => <SkeletonRow key={i} />)
                  : orders.length === 0
                  ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-14 text-center text-gray-400">
                        <svg className="w-10 h-10 mx-auto mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        Aucune commande trouvée
                      </td>
                    </tr>
                  )
                  : orders.map((order) => {
                    const id = order._id ?? order.id;
                    const customerName = order.user?.name ?? order.customerName ?? "—";
                    const customerEmail = order.user?.email ?? order.customerEmail ?? "";
                    const itemCount = order.items?.length ?? order.orderItems?.length ?? 0;
                    return (
                      <tr key={id} className="hover:bg-gray-50 transition-colors">
                        {/* Order # */}
                        <td className="px-4 py-3 font-mono text-indigo-600 font-semibold whitespace-nowrap">
                          #{String(id).slice(-8).toUpperCase()}
                        </td>

                        {/* Customer */}
                        <td className="px-4 py-3">
                          <div className="font-medium text-gray-800">{customerName}</div>
                          {customerEmail && (
                            <div className="text-xs text-gray-400 truncate max-w-[160px]">{customerEmail}</div>
                          )}
                        </td>

                        {/* Date */}
                        <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                          {fmtDate(order.createdAt)}
                        </td>

                        {/* Items */}
                        <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                          {itemCount} article{itemCount !== 1 ? "s" : ""}
                        </td>

                        {/* Total */}
                        <td className="px-4 py-3 font-semibold text-gray-800 whitespace-nowrap">
                          {fmt(order.totalPrice ?? order.total)}
                        </td>

                        {/* Status select */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <StatusBadge status={order.status} />
                            <select
                              value={order.status}
                              disabled={updating === id}
                              onChange={(e) => handleStatusChange(id, e.target.value)}
                              className="text-xs border border-gray-200 rounded-md px-1.5 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-400 disabled:opacity-50"
                            >
                              {Object.entries(STATUS_META).map(([v, { label }]) => (
                                <option key={v} value={v}>{label}</option>
                              ))}
                            </select>
                            {updating === id && (
                              <svg className="w-3.5 h-3.5 animate-spin text-indigo-500" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                              </svg>
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          <Link
                            to={`/admin/orders/${id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
                          >
                            Voir détail
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-gray-50">
              <p className="text-xs text-gray-500">
                Page {page} sur {totalPages}
              </p>
              <div className="flex gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  ← Préc.
                </button>
                {[...Array(Math.min(totalPages, 5))].map((_, i) => {
                  const p = i + 1;
                  return (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                        page === p
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Suiv. →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
