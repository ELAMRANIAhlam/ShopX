import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

/* ─── Helpers ────────────────────────────────────────────────────── */
const EMPTY_FORM = {
  name: "", description: "", price: "", comparePrice: "",
  stock: "", category: "", brand: "", sku: "",
  isFeatured: false, isActive: true,
  tags: "",
};

/* ─── Field components ───────────────────────────────────────────── */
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

/* ─── Image uploader ─────────────────────────────────────────────── */
function ImageUploader({ images, onAdd, onRemove }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files) => {
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (e) => onAdd({ file, preview: e.target.result });
      reader.readAsDataURL(file);
    });
  };

  return (
    <div>
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors ${
          dragging ? "border-indigo-400 bg-indigo-50" : "border-gray-200 hover:border-indigo-300 hover:bg-gray-50"
        }`}
      >
        <input ref={inputRef} type="file" multiple accept="image/*" className="hidden"
          onChange={(e) => handleFiles(e.target.files)} />
        <svg className="w-8 h-8 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p className="text-sm text-gray-500">Glissez des images ici ou <span className="text-indigo-600 font-semibold">cliquez pour parcourir</span></p>
        <p className="text-xs text-gray-400 mt-1">PNG, JPG, WebP — max 5 MB par image</p>
      </div>

      {/* Previews */}
      {images.length > 0 && (
        <div className="flex flex-wrap gap-3 mt-3">
          {images.map((img, i) => (
            <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200 group">
              <img src={img.preview ?? img} alt="" className="w-full h-full object-cover" />
              {i === 0 && (
                <span className="absolute bottom-0 inset-x-0 bg-indigo-600/80 text-white text-[9px] font-semibold text-center py-0.5">
                  Principale
                </span>
              )}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onRemove(i); }}
                className="absolute top-1 right-1 w-5 h-5 bg-red-600 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
              >✕</button>
            </div>
          ))}
        </div>
      )}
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

/* ─── Main ───────────────────────────────────────────────────────── */
export default function AddProduct() {
  const { token } = useAuth();
  const navigate  = useNavigate();

  const [form,       setForm]       = useState(EMPTY_FORM);
  const [images,     setImages]     = useState([]);   // { file, preview }[]
  const [categories, setCategories] = useState([]);
  const [errors,     setErrors]     = useState({});
  const [saving,     setSaving]     = useState(false);
  const [globalError,setGlobalError]= useState(null);

  useEffect(() => {
    fetch("/api/categories", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => setCategories(Array.isArray(d) ? d : d.categories ?? []))
      .catch(() => {});
  }, [token]);

  const set = (k) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((err) => ({ ...err, [k]: undefined }));
  };

  /* Validation */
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
      /* Upload images first (multipart) */
      let uploadedUrls = [];
      if (images.length > 0) {
        const fd = new FormData();
        images.forEach((img) => fd.append("images", img.file));
        const upRes = await fetch("/api/upload", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        });
        if (upRes.ok) {
          const upData = await upRes.json();
          uploadedUrls = upData.urls ?? [];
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
        images:       uploadedUrls,
      };

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message ?? "Erreur lors de la création.");
      }
      navigate("/admin/products", { state: { success: "Produit créé avec succès." } });
    } catch (err) {
      setGlobalError(err.message);
    } finally {
      setSaving(false);
    }
  };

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
            <h1 className="text-2xl font-bold text-gray-900">Ajouter un produit</h1>
          </div>
        </div>

        {globalError && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 text-sm text-red-600 mb-6">{globalError}</div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid lg:grid-cols-3 gap-6">

            {/* ── Left col (2/3) ── */}
            <div className="lg:col-span-2 space-y-5">

              <Section title="Informations générales">
                <Field label="Nom du produit" required error={errors.name}>
                  <Input value={form.name} onChange={set("name")} placeholder="Ex : T-shirt coton bio noir" error={errors.name} />
                </Field>
                <Field label="Description">
                  <Textarea value={form.description} onChange={set("description")} placeholder="Décrivez le produit : matières, dimensions, usage…" />
                </Field>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Marque">
                    <Input value={form.brand} onChange={set("brand")} placeholder="Nike, Apple…" />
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
                <ImageUploader
                  images={images}
                  onAdd={(img) => setImages((prev) => [...prev, img])}
                  onRemove={(i) => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                />
              </Section>

            </div>

            {/* ── Right col (1/3) ── */}
            <div className="space-y-5">

              <Section title="Prix & stock">
                <Field label="Prix de vente (€)" required error={errors.price}>
                  <Input type="number" min="0" step="0.01" value={form.price} onChange={set("price")} placeholder="29.99" error={errors.price} />
                </Field>
                <Field label="Prix barré (€)">
                  <Input type="number" min="0" step="0.01" value={form.comparePrice} onChange={set("comparePrice")} placeholder="49.99" />
                  <p className="text-xs text-gray-400 mt-1">Affiché comme prix original avant réduction.</p>
                </Field>
                <Field label="Stock" required error={errors.stock}>
                  <Input type="number" min="0" value={form.stock} onChange={set("stock")} placeholder="100" error={errors.stock} />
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
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className={`relative w-10 h-5.5 rounded-full transition-colors ${form.isActive ? "bg-indigo-600" : "bg-gray-200"}`}
                    onClick={() => setForm((f) => ({ ...f, isActive: !f.isActive }))}>
                    <input type="checkbox" className="sr-only" checked={form.isActive} onChange={() => {}} />
                    <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.isActive ? "translate-x-5" : ""}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Produit actif</p>
                    <p className="text-xs text-gray-400">Visible sur la boutique</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className={`relative w-10 h-5.5 rounded-full transition-colors ${form.isFeatured ? "bg-indigo-600" : "bg-gray-200"}`}
                    onClick={() => setForm((f) => ({ ...f, isFeatured: !f.isFeatured }))}>
                    <input type="checkbox" className="sr-only" checked={form.isFeatured} onChange={() => {}} />
                    <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.isFeatured ? "translate-x-5" : ""}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Mis en avant</p>
                    <p className="text-xs text-gray-400">Affiché sur la page d'accueil</p>
                  </div>
                </label>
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
                  ) : "Créer le produit"}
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