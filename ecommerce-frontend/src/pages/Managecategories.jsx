import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

/* ─── Toast ──────────────────────────────────────────────────────── */
function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  const color = type === "error" ? "bg-red-600" : "bg-emerald-600";
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 ${color} text-white text-sm font-semibold px-4 py-3 rounded-xl shadow-lg`}>
      <span>{type === "error" ? "✖" : "✓"}</span>{msg}
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100">✕</button>
    </div>
  );
}

/* ─── Confirm ────────────────────────────────────────────────────── */
function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
        <p className="text-sm font-semibold text-gray-800 mb-1">Confirmer la suppression</p>
        <p className="text-sm text-gray-500 mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 border border-gray-200 text-gray-600 text-sm font-semibold py-2.5 rounded-xl hover:bg-gray-50 transition-colors">Annuler</button>
          <button onClick={onConfirm} className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors">Supprimer</button>
        </div>
      </div>
    </div>
  );
}

/* ─── Category Form Modal ────────────────────────────────────────── */
function CategoryModal({ category, onSave, onClose, saving }) {
  const isEdit = !!category?._id;
  const [form, setForm] = useState({
    name:        category?.name        ?? "",
    description: category?.description ?? "",
    slug:        category?.slug        ?? "",
    image:       category?.image       ?? "",
    isActive:    category?.isActive    !== false,
  });
  const [errors, setErrors] = useState({});
  const nameRef = useRef(null);

  useEffect(() => { nameRef.current?.focus(); }, []);

  /* Auto-slug from name */
  const setName = (v) => {
    setForm((f) => ({
      ...f,
      name: v,
      slug: isEdit ? f.slug : v.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
    }));
    setErrors((e) => ({ ...e, name: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Le nom est requis.";
    return e;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onSave({ ...form, name: form.name.trim(), slug: form.slug.trim() || undefined });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">
            {isEdit ? "Modifier la catégorie" : "Nouvelle catégorie"}
          </h2>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              Nom <span className="text-red-500">*</span>
            </label>
            <input ref={nameRef} value={form.name} onChange={(e) => setName(e.target.value)}
              placeholder="Ex : Électronique"
              className={`w-full px-3.5 py-2.5 border rounded-xl text-sm bg-white transition focus:outline-none focus:ring-2 focus:ring-indigo-500/30 ${
                errors.name ? "border-red-300" : "border-gray-200 focus:border-indigo-400"
              }`} />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>

          {/* Slug */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Slug (URL)</label>
            <input value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              placeholder="electronique"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm bg-white transition focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 font-mono" />
            <p className="text-xs text-gray-400 mt-1">Généré automatiquement depuis le nom.</p>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={3} placeholder="Courte description de la catégorie…"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm bg-white resize-none transition focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400" />
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Image (URL)</label>
            <input value={form.image} onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
              placeholder="https://…"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm bg-white transition focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400" />
            {form.image && (
              <img src={form.image} alt="preview" className="mt-2 w-16 h-16 object-cover rounded-xl border border-gray-100"
                onError={(e) => { e.target.style.display = "none"; }} />
            )}
          </div>

          {/* Active toggle */}
          <label className="flex items-center gap-3 cursor-pointer">
            <div className={`relative w-10 h-5.5 rounded-full transition-colors flex-shrink-0 ${form.isActive ? "bg-indigo-600" : "bg-gray-200"}`}
              onClick={() => setForm((f) => ({ ...f, isActive: !f.isActive }))}>
              <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.isActive ? "translate-x-5" : ""}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">Catégorie active</p>
              <p className="text-xs text-gray-400">Visible sur la boutique</p>
            </div>
          </label>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 border border-gray-200 text-gray-600 text-sm font-semibold py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
              Annuler
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2">
              {saving ? (
                <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>Enregistrement…</>
              ) : isEdit ? "Sauvegarder" : "Créer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── Category Row ───────────────────────────────────────────────── */
function CategoryRow({ cat, onEdit, onDelete }) {
  return (
    <tr className="hover:bg-gray-50/50 transition-colors">
      {/* Image */}
      <td className="px-4 py-3">
        <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 border border-gray-100 flex-shrink-0">
          {cat.image
            ? <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center text-gray-300 text-xl">🗂</div>}
        </div>
      </td>
      {/* Name */}
      <td className="px-4 py-3">
        <p className="font-medium text-gray-800">{cat.name}</p>
        {cat.slug && <p className="text-xs text-gray-400 font-mono mt-0.5">/{cat.slug}</p>}
      </td>
      {/* Description */}
      <td className="px-4 py-3 max-w-xs">
        <p className="text-sm text-gray-500 truncate">{cat.description || "—"}</p>
      </td>
      {/* Products count */}
      <td className="px-4 py-3">
        <span className="text-sm font-semibold text-gray-700">
          {cat.productCount ?? "—"}
        </span>
      </td>
      {/* Status */}
      <td className="px-4 py-3">
        {cat.isActive !== false
          ? <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">Active</span>
          : <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded-full">Inactive</span>}
      </td>
      {/* Actions */}
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1">
          <button onClick={() => onEdit(cat)}
            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Modifier">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button onClick={() => onDelete(cat)}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Supprimer">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </td>
    </tr>
  );
}

/* ─── Skeleton row ───────────────────────────────────────────────── */
function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      <td className="px-4 py-3"><div className="w-12 h-12 bg-gray-100 rounded-xl" /></td>
      <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-32" /></td>
      <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-48" /></td>
      <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-8" /></td>
      <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-16" /></td>
      <td className="px-4 py-3"><div className="h-4 bg-gray-100 rounded w-16 ml-auto" /></td>
    </tr>
  );
}

/* ─── Main ───────────────────────────────────────────────────────── */
export default function ManageCategories() {
  const { token } = useAuth();

  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [search,     setSearch]     = useState("");
  const [modal,      setModal]      = useState(null); // null | { mode: "add"|"edit", data: {} }
  const [confirm,    setConfirm]    = useState(null); // { id, name }
  const [saving,     setSaving]     = useState(false);
  const [toast,      setToast]      = useState(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/categories", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setCategories(Array.isArray(data) ? data : data.categories ?? []);
    } catch {
      setError("Impossible de charger les catégories.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  /* ── CRUD handlers ── */
  const handleSave = async (formData) => {
    setSaving(true);
    const isEdit = !!modal.data?._id;
    const url    = isEdit ? `/api/categories/${modal.data._id}` : "/api/categories";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error();
      const saved = await res.json();

      if (isEdit) {
        setCategories((prev) => prev.map((c) => (c._id === saved._id ? saved : c)));
        setToast({ msg: "Catégorie mise à jour.", type: "success" });
      } else {
        setCategories((prev) => [saved, ...prev]);
        setToast({ msg: "Catégorie créée.", type: "success" });
      }
      setModal(null);
    } catch {
      setToast({ msg: "Enregistrement impossible.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm) return;
    try {
      const res = await fetch(`/api/categories/${confirm.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      setCategories((prev) => prev.filter((c) => c._id !== confirm.id));
      setToast({ msg: `"${confirm.name}" supprimée.`, type: "success" });
    } catch {
      setToast({ msg: "Suppression impossible. Des produits y sont peut-être attachés.", type: "error" });
    } finally {
      setConfirm(null);
    }
  };

  /* ── Filtered list ── */
  const filtered = categories.filter((c) =>
    !search || c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-indigo-500 uppercase tracking-widest mb-1">Administration</p>
            <h1 className="text-2xl font-bold text-gray-900">Catégories</h1>
            {!loading && (
              <p className="text-sm text-gray-400 mt-1">{categories.length} catégorie{categories.length !== 1 ? "s" : ""}</p>
            )}
          </div>
          <button
            onClick={() => setModal({ mode: "add", data: {} })}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm shadow-indigo-200">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nouvelle catégorie
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-5">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input type="text" placeholder="Rechercher une catégorie…" value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition" />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 text-sm text-red-600 mb-5 flex justify-between">
            {error}
            <button onClick={fetchCategories} className="font-semibold underline">Réessayer</button>
          </div>
        )}

        {/* Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-16">Image</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Nom</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Description</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Produits</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Statut</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  [1,2,3,4].map((i) => <SkeletonRow key={i} />)
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-16 text-center">
                      <p className="text-gray-400 text-sm mb-3">
                        {search ? `Aucune catégorie correspondant à "${search}".` : "Aucune catégorie créée."}
                      </p>
                      {!search && (
                        <button onClick={() => setModal({ mode: "add", data: {} })}
                          className="text-indigo-600 text-sm font-semibold hover:underline">
                          Créer la première catégorie →
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  filtered.map((cat) => (
                    <CategoryRow
                      key={cat._id}
                      cat={cat}
                      onEdit={(c) => setModal({ mode: "edit", data: c })}
                      onDelete={(c) => setConfirm({ id: c._id, name: c.name })}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Back link */}
        <div className="mt-6">
          <Link to="/admin" className="text-sm text-gray-400 hover:text-indigo-600 transition-colors flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Retour au tableau de bord
          </Link>
        </div>

      </div>

      {/* Modal */}
      {modal && (
        <CategoryModal
          category={modal.data}
          saving={saving}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}

      {/* Confirm delete */}
      {confirm && (
        <ConfirmDialog
          message={`Supprimer la catégorie "${confirm.name}" ? Les produits associés ne seront pas supprimés, mais ils perdront leur catégorie.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirm(null)}
        />
      )}

      {/* Toast */}
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}