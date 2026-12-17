import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

/* ─── Helpers ────────────────────────────────────────────────────── */
const fmt = (n) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n ?? 0);

/* ─── Toast ──────────────────────────────────────────────────────── */
function Toast({ msg, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);
  const color = type === "error" ? "bg-red-600" : "bg-emerald-600";
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 ${color} text-white text-sm font-semibold px-4 py-3 rounded-xl shadow-lg`}>
      <span>{type === "error" ? "✖" : "✓"}</span>
      {msg}
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100">✕</button>
    </div>
  );
}

/* ─── Confirm Dialog ─────────────────────────────────────────────── */
function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
        <p className="text-sm font-semibold text-gray-800 mb-1">Confirmer la suppression</p>
        <p className="text-sm text-gray-500 mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel}
            className="flex-1 border border-gray-200 text-gray-600 text-sm font-semibold py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
            Annuler
          </button>
          <button onClick={onConfirm}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors">
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Skeleton row ───────────────────────────────────────────────── */
function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      <td className="px-4 py-3"><div className="w-10 h-10 bg-gray-100 rounded-lg" /></td>
      <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-40" /></td>
      <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-20" /></td>
      <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-16" /></td>
      <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-12" /></td>
      <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-20" /></td>
      <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-16" /></td>
    </tr>
  );
}

/* ─── Main ───────────────────────────────────────────────────────── */
export default function ManageProducts() {
  const { token } = useAuth();
  const navigate  = useNavigate();

  const [products,   setProducts]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [toast,      setToast]      = useState(null);
  const [confirm,    setConfirm]    = useState(null); // { id, name }

  /* Filters & pagination */
  const [search,   setSearch]   = useState("");
  const [catFilter,setCatFilter]= useState("");
  const [stockFilter,setStockFilter] = useState(""); // "" | "low" | "out"
  const [page,     setPage]     = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const LIMIT = 12;

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page, limit: LIMIT,
        ...(search     && { search }),
        ...(catFilter  && { category: catFilter }),
        ...(stockFilter === "low"  && { lowStock: "true" }),
        ...(stockFilter === "out"  && { outOfStock: "true" }),
      });
      const res = await fetch(`/api/products?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : data.products ?? []);
      setTotalPages(data.totalPages ?? 1);
    } catch {
      setError("Impossible de charger les produits.");
    } finally {
      setLoading(false);
    }
  }, [token, page, search, catFilter, stockFilter]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  useEffect(() => {
    fetch("/api/categories", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => setCategories(Array.isArray(d) ? d : d.categories ?? []))
      .catch(() => {});
  }, [token]);

  /* Reset page on filter change */
  useEffect(() => { setPage(1); }, [search, catFilter, stockFilter]);

  const handleDelete = async () => {
    if (!confirm) return;
    try {
      const res = await fetch(`/api/products/${confirm.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      setProducts((prev) => prev.filter((p) => p._id !== confirm.id));
      setToast({ msg: `"${confirm.name}" supprimé.`, type: "success" });
    } catch {
      setToast({ msg: "Suppression impossible.", type: "error" });
    } finally {
      setConfirm(null);
    }
  };

  const stockBadge = (stock) => {
    if (stock === 0)   return <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">Épuisé</span>;
    if (stock <= 5)    return <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">{stock} restants</span>;
    return <span className="text-xs text-gray-500">{stock}</span>;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-indigo-500 uppercase tracking-widest mb-1">Administration</p>
            <h1 className="text-2xl font-bold text-gray-900">Produits</h1>
          </div>
          <Link to="/admin/products/add"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm shadow-indigo-200">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Ajouter un produit
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-5">
          {/* Search */}
          <div className="relative flex-1 min-w-48">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" placeholder="Rechercher un produit…" value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition" />
          </div>
          {/* Category */}
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition">
            <option value="">Toutes les catégories</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          {/* Stock */}
          <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition">
            <option value="">Tous les stocks</option>
            <option value="low">Stock faible (≤ 5)</option>
            <option value="out">Épuisé</option>
          </select>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 text-sm text-red-600 mb-5 flex justify-between">
            {error}
            <button onClick={fetchProducts} className="font-semibold underline">Réessayer</button>
          </div>
        )}

        {/* Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-14">Image</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Nom</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Catégorie</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Prix</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Stock</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Vendus</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  [1,2,3,4,5,6].map((i) => <SkeletonRow key={i} />)
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-16 text-center text-gray-400 text-sm">
                      Aucun produit trouvé.{" "}
                      <Link to="/admin/products/add" className="text-indigo-600 font-semibold">Ajouter le premier</Link>
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p._id} className="hover:bg-gray-50/50 transition-colors">
                      {/* Image */}
                      <td className="px-4 py-3">
                        <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden border border-gray-100">
                          {p.images?.[0]
                            ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center text-gray-300">📦</div>}
                        </div>
                      </td>
                      {/* Name */}
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-800 truncate max-w-[200px]">{p.name}</p>
                        <p className="text-xs text-gray-400 font-mono">{p._id?.slice(-6)}</p>
                      </td>
                      {/* Category */}
                      <td className="px-4 py-3">
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                          {p.category?.name ?? "—"}
                        </span>
                      </td>
                      {/* Price */}
                      <td className="px-4 py-3 font-semibold text-gray-800">{fmt(p.price)}</td>
                      {/* Stock */}
                      <td className="px-4 py-3">{stockBadge(p.stock ?? p.countInStock ?? 0)}</td>
                      {/* Sold */}
                      <td className="px-4 py-3 text-gray-500">{p.sold ?? 0}</td>
                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => navigate(`/admin/products/edit/${p._id}`)}
                            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            title="Modifier">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => setConfirm({ id: p._id, name: p.name })}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Supprimer">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <p className="text-xs text-gray-400">Page {page} sur {totalPages}</p>
              <div className="flex gap-1">
                <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg disabled:opacity-40 hover:border-indigo-300 transition-colors">
                  ← Préc.
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const n = Math.min(Math.max(page - 2, 1) + i, totalPages);
                  return (
                    <button key={n} onClick={() => setPage(n)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                        n === page ? "bg-indigo-600 text-white" : "border border-gray-200 hover:border-indigo-300"
                      }`}>
                      {n}
                    </button>
                  );
                })}
                <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg disabled:opacity-40 hover:border-indigo-300 transition-colors">
                  Suiv. →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {confirm && (
        <ConfirmDialog
          message={`Supprimer "${confirm.name}" ? Cette action est irréversible.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirm(null)}
        />
      )}
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}