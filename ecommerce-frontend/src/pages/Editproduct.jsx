import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

/* ─── Helpers ────────────────────────────────────────────────────── */
const toStr = (v) => (v === undefined || v === null ? "" : String(v));

/* ─── Field / Input / Textarea ───────────────────────────────────── */
function Field({ label, required, error, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

function Input({ error, ...props }) {
  return (
    <input
      {...props}
      className={`w-full px-3.5 py-2.5 border rounded-xl text-sm bg-white transition focus:outline-none focus:ring-2 focus:ring-indigo-500/30 ${
        error ? "border-red-300 focus:border-red-400" : "border-gray-200 focus:border-indigo-400"
      }`}
    />
  );
}

function Textarea({ error, ...props }) {
  return (
    <textarea
      {...props}
      rows={4}
      className={`w-full px-3.5 py-2.5 border rounded-xl text-sm bg-white resize-none transition focus:outline-none focus:ring-2 focus:ring-indigo-500/30 ${
        error ? "border-red-300 focus:border-red-400" : "border-gray-200 focus:border-indigo-400"
      }`}
    />
  );
}

/* ─── Image manager ──────────────────────────────────────────────── */
function ImageManager({ existing, newImages, onRemoveExisting, onAddNew, onRemoveNew }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files) => {
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (e) => onAddNew({ file, preview: e.target.result });
      reader.readAsDataURL(file);
    });
  };

  return (
    <div className="space-y-3">
      {/* Existing */}
      {existing.length > 0 && (
        <div>
          <p className="text-xs text-gray-400 mb-2">Images actuelles</p>
          <div className="flex flex-wrap gap-3">
            {existing.map((url, i) => (
              <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200 group">
                <img src={url} alt="" className="w-full h-full object-cover" />
                {i === 0 && (
                  <span className="absolute bottom-0 inset-x-0 bg-indigo-600/80 text-white text-[9px] font-semibold text-center py-0.5">
                    Principale
                  </span>
                )}
                <button type="button" onClick={() => onRemoveExisting(i)}
                  className="absolute top-1 right-1 w-5 h-5 bg-red-600 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New images */}
      {newImages.length > 0 && (
        <div>
          <p className="text-xs text-gray-400 mb-2">Nouvelles images</p>
          <div className="flex flex-wrap gap-3">
            {newImages.map((img, i) => (
              <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-indigo-200 group">
                <img src={img.preview} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => onRemoveNew(i)}
                  className="absolute top-1 right-1 w-5 h-5 bg-red-600 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-colors ${
          dragging ? "border-indigo-400 bg-indigo-50" : "border-gray-200 hover:border-indigo-300 hover:bg-gray-50"
        }`}
      >
        <input ref={inputRef} type="file" multiple accept="image/*" className="hidden"
          onChange={(e) => handleFiles(e.target.files)} />
        <p className="text-sm text-gray-500">
          <span className="text-indigo-600 font-semibold">Ajouter des images</span> ou glisser-déposer
        </p>
        <p className="text-xs text-gray-400 mt-1">PNG, JPG, WebP — max 5 MB</p>
      </div>
    </div>
  );
}

/* ─── Section wrapper ────────────────────────────────────────────── */
function Section({ title, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-5">
      <h2 className="text-sm font-semibold text-gray-800 border-b border-gray-100 pb-3">{title}</h2>
      {children}
    </div>
  );
}

/* ─── Skeleton ───────────────────────────────────────────────────── */
function Skeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="h-8 bg-gray-100 rounded-xl w-48" />
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="h-64 bg-gray-100 rounded-2xl" />
          <div className="h-48 bg-gray-100 rounded-2xl" />
        </div>
        <div className="space-y-5">
          <div className="h-48 bg-gray-100 rounded-2xl" />
          <div className="h-32 bg-gray-100 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

/* ─── Main ───────────────────────────────────────────────────────── */
export default function EditProduct() {
  const { id }    = useParams();
  const { token } = useAuth();
  const navigate  = useNavigate();

  const [form,          setForm]          = useState(null);
  const [existingImages,setExistingImages]= useState([]);
  const [newImages,     setNewImages]     = useState([]);
  const [categories,    setCategories]    = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [errors,        setErrors]        = useState({});
  const [saving,        setSaving]        = useState(false);
  const [globalError,   setGlobalError]   = useState(null);
  const [fetchError,    setFetchError]    = useState(null);

  /* Load product + categories */
  useEffect(() => {
    const h = { Authorization: `Bearer ${token}` };
    Promise.all([
      fetch(`/api/products/${id}`,   { headers: h }).then((r) => r.json()),
      fetch("/api/categories",       { headers: h }).then((r) => r.json()),
    ])
      .then(([product, cats]) => {
        setForm({
          name:         toStr(product.name),
          description:  toStr(product.description),
          price:        toStr(product.price),
          comparePrice: toStr(product.comparePrice),
          stock:        toStr(product.stock ?? product.countInStock),
          category:     product.category?._id ?? toStr(product.category),
          brand:        toStr(product.brand),
          sku:          toStr(product.sku),
          isFeatured:   !!product.isFeatured,
          isActive:     product.isActive !== false,
          tags:         Array.isArray(product.tags) ? product.tags.join(", ") : toStr(product.tags),
        });
        setExistingImages(product.images ?? []);
        setCategories(Array.isArray(cats) ? cats : cats.categories ?? []);
      })
      .catch(() => setFetchError("Impossible de charger le produit."))
      .finally(() => setLoading(false));
  }, [id, token]);

  const set = (k) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((err) => ({ ...err, [k]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim())        e.name     = "Le nom est requis.";
    if (!form.price || isNaN(+form.price) || +form.price < 0) e.price = "Prix invalide.";
    if (!form.category)           e.category = "Sélectionnez une catégorie.";
    if (form.stock === "" || isNaN(+form.stock)) e.stock = "Stock invalide.";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    setGlobalError(null);
    try {
      /* Upload new images */
      let newUrls = [];
      if (newImages.length > 0) {
        const fd = new FormData();
        newImages.forEach((img) => fd.append("images", img.file));
        const upRes = await fetch("/api/upload", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        });
        if (upRes.ok) {
          const upData = await upRes.json();
          newUrls = upData.urls ?? [];
        }
      }

      const payload = {
        name:         form.name.trim(),
        description:  form.description.trim(),
        price:        parseFloat(form.price),
        comparePrice: form.comparePrice ? parseFloat(form.comparePrice) : undefined,
        stock:        parseInt(form.stock, 10),
        category:     form.category,
        brand:        form.brand.trim() || undefined,
        sku:          form.sku.trim()   || undefined,
        isFeatured:   form.isFeatured,
        isActive:     form.isActive,
        tags:         form.tags ? form.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
        images:       [...existingImages, ...newUrls],
      };

      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message ?? "Erreur lors de la mise à jour.");
      }
      navigate("/admin/products", { state: { success: "Produit mis à jour." } });
    } catch (err) {
      setGlobalError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-gray-50"><div className="max-w-4xl mx-auto px-4 py-10"><Skeleton /></div></div>;

  if (fetchError) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <p className="text-sm text-red-600 font-semibold mb-3">{fetchError}</p>
        <Link to="/admin/products" className="text-indigo-600 text-sm font-semibold underline">Retour</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link to="/admin/products" className="p-2 rounded-xl hover:bg-gray-200 transition-colors text-gray-500">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div>
            <p className="text-xs font-semibold text-indigo-500 uppercase tracking-widest">Administration · Produits</p>
            <h1 className="text-2xl font-bold text-gray-900">Modifier le produit</h1>
          </div>
        </div>

        {globalError && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 text-sm text-red-600 mb-6">{globalError}</div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid lg:grid-cols-3 gap-6">

            {/* ── Left (2/3) ── */}
            <div className="lg:col-span-2 space-y-5">

              <Section title="Informations générales">
                <Field label="Nom du produit" required error={errors.name}>
                  <Input value={form.name} onChange={set("name")} placeholder="Nom du produit" error={errors.name} />
                </Field>
                <Field label="Description">
                  <Textarea value={form.description} onChange={set("description")} placeholder="Description détaillée…" />
                </Field>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Marque">
                    <Input value={form.brand} onChange={set("brand")} placeholder="Marque" />
                  </Field>
                  <Field label="SKU / Référence">
                    <Input value={form.sku} onChange={set("sku")} placeholder="SKU-0001" />
                  </Field>
                </div>
                <Field label="Tags (séparés par des virgules)">
                  <Input value={form.tags} onChange={set("tags")} placeholder="été, coton, promo" />
                </Field>
              </Section>

              <Section title="Images">
                <ImageManager
                  existing={existingImages}
                  newImages={newImages}
                  onRemoveExisting={(i) => setExistingImages((prev) => prev.filter((_, idx) => idx !== i))}
                  onAddNew={(img) => setNewImages((prev) => [...prev, img])}
                  onRemoveNew={(i) => setNewImages((prev) => prev.filter((_, idx) => idx !== i))}
                />
              </Section>

            </div>

            {/* ── Right (1/3) ── */}
            <div className="space-y-5">

              <Section title="Prix & stock">
                <Field label="Prix de vente (€)" required error={errors.price}>
                  <Input type="number" min="0" step="0.01" value={form.price} onChange={set("price")} error={errors.price} />
                </Field>
                <Field label="Prix barré (€)">
                  <Input type="number" min="0" step="0.01" value={form.comparePrice} onChange={set("comparePrice")} />
                </Field>
                <Field label="Stock" required error={errors.stock}>
                  <Input type="number" min="0" value={form.stock} onChange={set("stock")} error={errors.stock} />
                </Field>
              </Section>

              <Section title="Organisation">
                <Field label="Catégorie" required error={errors.category}>
                  <select value={form.category} onChange={set("category")}
                    className={`w-full px-3.5 py-2.5 border rounded-xl text-sm bg-white transition focus:outline-none focus:ring-2 focus:ring-indigo-500/30 ${
                      errors.category ? "border-red-300" : "border-gray-200 focus:border-indigo-400"
                    }`}>
                    <option value="">Sélectionner…</option>
                    {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                  {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category}</p>}
                </Field>
              </Section>

              <Section title="Visibilité">
                {[
                  { key: "isActive",   label: "Produit actif",   sub: "Visible sur la boutique" },
                  { key: "isFeatured", label: "Mis en avant",    sub: "Affiché sur la page d'accueil" },
                ].map(({ key, label, sub }) => (
                  <label key={key} className="flex items-center gap-3 cursor-pointer">
                    <div className={`relative w-10 h-5.5 rounded-full transition-colors flex-shrink-0 ${form[key] ? "bg-indigo-600" : "bg-gray-200"}`}
                      onClick={() => setForm((f) => ({ ...f, [key]: !f[key] }))}>
                      <input type="checkbox" className="sr-only" checked={form[key]} onChange={() => {}} />
                      <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form[key] ? "translate-x-5" : ""}`} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">{label}</p>
                      <p className="text-xs text-gray-400">{sub}</p>
                    </div>
                  </label>
                ))}
              </Section>

              {/* Submit */}
              <div className="flex flex-col gap-3">
                <button type="submit" disabled={saving}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors shadow-sm shadow-indigo-200 flex items-center justify-center gap-2">
                  {saving ? (
                    <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>Enregistrement…</>
                  ) : "Sauvegarder les modifications"}
                </button>
                <Link to="/admin/products"
                  className="w-full text-center border border-gray-200 text-gray-600 font-semibold py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-sm">
                  Annuler
                </Link>
              </div>

            </div>
          </div>
        </form>
      </div>
    </div>
  );
}