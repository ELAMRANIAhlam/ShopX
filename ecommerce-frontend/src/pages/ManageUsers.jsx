import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

/* ─── HELPERS ────────────────────────────────────────────── */
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }) : "—";

const ROLE_META = {
  admin: { label: "Admin",    color: "bg-violet-100 text-violet-700 ring-violet-300" },
  user:  { label: "Client",   color: "bg-sky-100 text-sky-700 ring-sky-300" },
};

function RoleBadge({ role }) {
  const meta = ROLE_META[role] ?? { label: role, color: "bg-gray-100 text-gray-600 ring-gray-300" };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ring-1 ring-inset ${meta.color}`}>
      {meta.label}
    </span>
  );
}

/* ─── AVATAR ─────────────────────────────────────────────── */
function Avatar({ name, image }) {
  if (image) {
    return <img src={image} alt={name} className="w-8 h-8 rounded-full object-cover border border-gray-200" />;
  }
  const initials = (name ?? "?")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const colors = [
    "bg-indigo-200 text-indigo-700",
    "bg-emerald-200 text-emerald-700",
    "bg-amber-200 text-amber-700",
    "bg-rose-200 text-rose-700",
    "bg-sky-200 text-sky-700",
  ];
  const colorIdx = (name?.charCodeAt(0) ?? 0) % colors.length;
  return (
    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${colors[colorIdx]}`}>
      {initials}
    </div>
  );
}

/* ─── CONFIRM MODAL ──────────────────────────────────────── */
function ConfirmModal({ user, action, onConfirm, onCancel, loading }) {
  if (!user) return null;
  const isDelete = action === "delete";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-[fadeIn_0.15s_ease]">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${isDelete ? "bg-red-100" : "bg-amber-100"}`}>
          <svg className={`w-6 h-6 ${isDelete ? "text-red-600" : "text-amber-600"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d={isDelete
                ? "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                : "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"}
            />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-gray-900 text-center mb-2">
          {isDelete ? "Supprimer l'utilisateur" : "Modifier le rôle"}
        </h3>
        <p className="text-sm text-gray-500 text-center mb-6">
          {isDelete
            ? <>Voulez-vous vraiment supprimer <strong>{user.name}</strong> ? Cette action est irréversible.</>
            : <>Passer <strong>{user.name}</strong> en {user.role === "admin" ? "client" : "admin"} ?</>
          }
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 py-2.5 text-sm font-semibold text-white rounded-xl transition-colors disabled:opacity-60 flex items-center justify-center gap-2 ${
              isDelete ? "bg-red-600 hover:bg-red-700" : "bg-amber-500 hover:bg-amber-600"
            }`}
          >
            {loading ? (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            ) : null}
            {isDelete ? "Supprimer" : "Confirmer"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── SKELETON ───────────────────────────────────────────── */
function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      {[...Array(6)].map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 bg-gray-200 rounded" style={{ width: `${60 + (i * 10) % 40}%` }} />
        </td>
      ))}
    </tr>
  );
}

/* ─── MAIN COMPONENT ─────────────────────────────────────── */
export default function ManageUsers() {
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  // filters
  const [search, setSearch]       = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage]           = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const LIMIT = 15;

  // modal
  const [modal, setModal] = useState(null); // { user, action: "delete"|"toggle-role" }
  const [modalLoading, setModalLoading] = useState(false);

  /* fetch -------------------------------------------------- */
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit: LIMIT };
      if (search.trim()) params.search = search.trim();
      if (roleFilter)    params.role   = roleFilter;

      const { data } = await api.get("/api/admin/users", { params });
      setUsers(data.users ?? data);
      setTotalPages(data.pages ?? 1);
      setTotalCount(data.total ?? (data.users ?? data).length);
    } catch (err) {
      setError(err?.response?.data?.message ?? "Impossible de charger les utilisateurs.");
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);
  useEffect(() => { setPage(1); }, [search, roleFilter]);

  /* actions ------------------------------------------------ */
  const handleConfirm = async () => {
    if (!modal) return;
    const { user, action } = modal;
    const userId = user._id ?? user.id;
    setModalLoading(true);
    try {
      if (action === "delete") {
        await api.delete(`/api/admin/users/${userId}`);
        setUsers((prev) => prev.filter((u) => (u._id ?? u.id) !== userId));
        setTotalCount((c) => c - 1);
      } else if (action === "toggle-role") {
        const newRole = user.role === "admin" ? "user" : "admin";
        await api.patch(`/api/admin/users/${userId}/role`, { role: newRole });
        setUsers((prev) =>
          prev.map((u) => (u._id ?? u.id) === userId ? { ...u, role: newRole } : u)
        );
      }
      setModal(null);
    } catch {
      alert("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setModalLoading(false);
    }
  };

  /* ─── RENDER ──────────────────────────────────────────── */
  return (
    <>
      <ConfirmModal
        user={modal?.user}
        action={modal?.action}
        onConfirm={handleConfirm}
        onCancel={() => setModal(null)}
        loading={modalLoading}
      />

      <div className="min-h-screen bg-gray-50">

        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-5">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Gestion des utilisateurs</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                {totalCount} utilisateur{totalCount !== 1 ? "s" : ""} enregistré{totalCount !== 1 ? "s" : ""}
              </p>
            </div>
            {/* Stats pills */}
            <div className="flex gap-2">
              <div className="px-3 py-1.5 bg-violet-50 border border-violet-200 rounded-lg text-xs font-semibold text-violet-700">
                {users.filter((u) => u.role === "admin").length} admins
              </div>
              <div className="px-3 py-1.5 bg-sky-50 border border-sky-200 rounded-lg text-xs font-semibold text-sky-700">
                {users.filter((u) => u.role !== "admin").length} clients
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-sm">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Rechercher par nom, email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value="">Tous les rôles</option>
              <option value="user">Clients</option>
              <option value="admin">Admins</option>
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
                    {["Utilisateur", "Email", "Rôle", "Inscrit le", "Commandes", "Actions"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading
                    ? [...Array(8)].map((_, i) => <SkeletonRow key={i} />)
                    : users.length === 0
                    ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-14 text-center text-gray-400">
                          <svg className="w-10 h-10 mx-auto mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          Aucun utilisateur trouvé
                        </td>
                      </tr>
                    )
                    : users.map((user) => {
                      const userId = user._id ?? user.id;
                      const orderCount = user.ordersCount ?? user.orders?.length ?? "—";
                      return (
                        <tr key={userId} className="hover:bg-gray-50 transition-colors">

                          {/* User */}
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <Avatar name={user.name} image={user.avatar ?? user.image} />
                              <div className="min-w-0">
                                <p className="font-medium text-gray-800 truncate max-w-[140px]">{user.name ?? "—"}</p>
                              </div>
                            </div>
                          </td>

                          {/* Email */}
                          <td className="px-4 py-3 text-gray-500 truncate max-w-[200px]">
                            {user.email ?? "—"}
                          </td>

                          {/* Role */}
                          <td className="px-4 py-3">
                            <RoleBadge role={user.role} />
                          </td>

                          {/* Date */}
                          <td className="px-4 py-3 text-gray-400 whitespace-nowrap">
                            {fmtDate(user.createdAt)}
                          </td>

                          {/* Orders */}
                          <td className="px-4 py-3 text-center font-medium text-gray-700">
                            {orderCount}
                          </td>

                          {/* Actions */}
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              {/* View orders */}
                              <Link
                                to={`/admin/orders?user=${userId}`}
                                title="Voir les commandes"
                                className="p-1.5 rounded-lg text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                              </Link>

                              {/* Toggle role */}
                              <button
                                title={user.role === "admin" ? "Rétrograder en client" : "Promouvoir admin"}
                                onClick={() => setModal({ user, action: "toggle-role" })}
                                className="p-1.5 rounded-lg text-gray-400 hover:bg-amber-50 hover:text-amber-600 transition-colors"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                </svg>
                              </button>

                              {/* Delete */}
                              <button
                                title="Supprimer l'utilisateur"
                                onClick={() => setModal({ user, action: "delete" })}
                                className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  }
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-gray-50">
                <p className="text-xs text-gray-500">
                  Page {page} sur {totalPages} — {totalCount} utilisateurs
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
    </>
  );
}
