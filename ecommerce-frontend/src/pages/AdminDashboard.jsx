import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

/* ─── Helpers ────────────────────────────────────────────────────── */
const fmt = (n) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n ?? 0);

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });

const STATUS_COLOR = {
  pending:    "bg-amber-100 text-amber-700",
  processing: "bg-blue-100 text-blue-700",
  shipped:    "bg-indigo-100 text-indigo-700",
  delivered:  "bg-emerald-100 text-emerald-700",
  cancelled:  "bg-red-100 text-red-700",
};
const STATUS_LABEL = {
  pending: "En attente", processing: "En cours",
  shipped: "Expédiée",  delivered: "Livrée", cancelled: "Annulée",
};

/* ─── KPI Card ───────────────────────────────────────────────────── */
function KpiCard({ icon, label, value, sub, trend, color }) {
  const positive = trend >= 0;
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${color}`}>{icon}</span>
        {trend !== undefined && (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${positive ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"}`}>
            {positive ? "▲" : "▼"} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900 tracking-tight">{value}</p>
        <p className="text-sm font-medium text-gray-500">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

/* ─── Mini sparkline (SVG pure, pas de lib) ─────────────────────── */
function Sparkline({ data = [], color = "#6366f1" }) {
  if (!data.length) return null;
  const max = Math.max(...data, 1);
  const w = 120, h = 36, pad = 2;
  const pts = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (w - pad * 2);
    const y = h - pad - (v / max) * (h - pad * 2);
    return `${x},${y}`;
  }).join(" ");
  const area = `M${pts.split(" ")[0]} L${pts} L${data.length > 1 ? (pad + (w - pad * 2)) : pad},${h - pad} L${pad},${h - pad} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-9" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`sg-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#sg-${color.replace("#","")})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/* ─── Bar Chart (ventes 7 jours) ─────────────────────────────────── */
function SalesChart({ data = [] }) {
  const max = Math.max(...data.map((d) => d.revenue), 1);
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-sm font-semibold text-gray-800">Revenus — 7 derniers jours</h2>
          <p className="text-xs text-gray-400">Mis à jour en temps réel</p>
        </div>
        <span className="text-xs text-indigo-600 font-semibold bg-indigo-50 px-2.5 py-1 rounded-lg">Cette semaine</span>
      </div>
      <div className="flex items-end gap-2 h-28">
        {data.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
            <div
              className="w-full rounded-t-lg bg-indigo-100 group-hover:bg-indigo-500 transition-colors duration-200 relative"
              style={{ height: `${Math.max(4, (d.revenue / max) * 100)}%` }}
            >
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                {fmt(d.revenue)}
              </div>
            </div>
            <span className="text-[10px] text-gray-400">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Skeleton ───────────────────────────────────────────────────── */
function Skeleton({ className }) {
  return <div className={`animate-pulse bg-gray-100 rounded-xl ${className}`} />;
}

/* ─── Main ───────────────────────────────────────────────────────── */
export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats,    setStats]    = useState(null);
  const [orders,   setOrders]   = useState([]);
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const h = { Authorization: `Bearer ${token}` };

    Promise.all([
      fetch("/api/admin/stats",            { headers: h, signal: controller.signal }).then((r) => r.json()),
      fetch("/api/orders?limit=6&sort=-createdAt", { headers: h, signal: controller.signal }).then((r) => r.json()),
      fetch("/api/products?sort=-sold&limit=5",    { headers: h, signal: controller.signal }).then((r) => r.json()),
    ])
      .then(([s, o, p]) => {
        setStats(s);
        setOrders(Array.isArray(o) ? o : o.orders ?? []);
        setProducts(Array.isArray(p) ? p : p.products ?? []);
      })
      .catch((err) => { if (err.name !== "AbortError") setError("Impossible de charger le tableau de bord."); })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [token]);

  /* Build chart data from stats.dailyRevenue or fallback */
  const chartData = stats?.dailyRevenue ?? Array.from({ length: 7 }, (_, i) => ({
    label: ["L", "M", "M", "J", "V", "S", "D"][i],
    revenue: 0,
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-indigo-500 uppercase tracking-widest mb-1">Administration</p>
            <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
          </div>
          <div className="flex gap-2">
            <Link to="/admin/products/add"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors shadow-sm shadow-indigo-200">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nouveau produit
            </Link>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 text-sm text-red-600 mb-6">{error}</div>
        )}

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {loading ? (
            [1,2,3,4].map((i) => <Skeleton key={i} className="h-32" />)
          ) : (
            <>
              <KpiCard icon="💰" label="Revenus du mois" value={fmt(stats?.monthlyRevenue)} trend={stats?.revenueTrend} color="bg-indigo-50" />
              <KpiCard icon="🛒" label="Commandes" value={stats?.totalOrders ?? 0} sub={`${stats?.pendingOrders ?? 0} en attente`} trend={stats?.ordersTrend} color="bg-amber-50" />
              <KpiCard icon="📦" label="Produits actifs" value={stats?.totalProducts ?? 0} sub={`${stats?.lowStock ?? 0} stock faible`} color="bg-emerald-50" />
              <KpiCard icon="👤" label="Clients" value={stats?.totalUsers ?? 0} trend={stats?.usersTrend} color="bg-purple-50" />
            </>
          )}
        </div>

        {/* Chart */}
        <div className="mb-6">
          {loading ? <Skeleton className="h-48" /> : <SalesChart data={chartData} />}
        </div>

        {/* Two columns: recent orders + top products */}
        <div className="grid lg:grid-cols-5 gap-6">

          {/* Recent orders — 3/5 */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-800">Dernières commandes</h2>
              <Link to="/admin/orders" className="text-xs text-indigo-600 font-semibold hover:underline">Voir tout →</Link>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[1,2,3,4].map((i) => <Skeleton key={i} className="h-10" />)}
              </div>
            ) : orders.length === 0 ? (
              <p className="text-sm text-gray-400 py-8 text-center">Aucune commande</p>
            ) : (
              <div className="divide-y divide-gray-50">
                {orders.map((o) => (
                  <Link key={o._id} to={`/admin/orders/${o._id}`}
                    className="flex items-center gap-3 py-3 hover:bg-gray-50 -mx-2 px-2 rounded-xl transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-xs font-mono font-bold text-indigo-600 flex-shrink-0">
                      {o._id?.slice(-3).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-800 truncate">{o.user?.name ?? "Client"}</p>
                      <p className="text-[11px] text-gray-400">{fmtDate(o.createdAt)}</p>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${STATUS_COLOR[o.status] ?? "bg-gray-100 text-gray-500"}`}>
                      {STATUS_LABEL[o.status] ?? o.status}
                    </span>
                    <span className="text-xs font-bold text-gray-800 flex-shrink-0">{fmt(o.totalAmount)}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Top products — 2/5 */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-800">Produits populaires</h2>
              <Link to="/admin/products" className="text-xs text-indigo-600 font-semibold hover:underline">Gérer →</Link>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[1,2,3,4,5].map((i) => <Skeleton key={i} className="h-10" />)}
              </div>
            ) : products.length === 0 ? (
              <p className="text-sm text-gray-400 py-8 text-center">Aucun produit</p>
            ) : (
              <div className="space-y-3">
                {products.map((p, i) => (
                  <div key={p._id} className="flex items-center gap-3">
                    <span className="w-5 text-xs font-bold text-gray-300 flex-shrink-0">{i + 1}</span>
                    <div className="w-9 h-9 rounded-lg bg-gray-50 border border-gray-100 overflow-hidden flex-shrink-0">
                      {p.images?.[0]
                        ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-gray-300 text-base">📦</div>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-800 truncate">{p.name}</p>
                      <div className="flex items-center gap-2">
                        <Sparkline data={p.salesHistory ?? [3,6,4,8,5,9,7]} color="#6366f1" />
                        <span className="text-[10px] text-gray-400 flex-shrink-0">{p.sold ?? 0} vendus</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Quick nav */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          {[
            { label: "Produits",   href: "/admin/products",   icon: "📦" },
            { label: "Catégories", href: "/admin/categories", icon: "🗂" },
            { label: "Commandes",  href: "/admin/orders",     icon: "🛒" },
            { label: "Utilisateurs",href: "/admin/users",     icon: "👥" },
          ].map((item) => (
            <Link key={item.href} to={item.href}
              className="flex items-center gap-3 bg-white border border-gray-100 hover:border-indigo-200 hover:shadow-sm rounded-2xl p-4 transition-all group">
              <span className="text-xl">{item.icon}</span>
              <span className="text-sm font-semibold text-gray-700 group-hover:text-indigo-600 transition-colors">{item.label}</span>
              <svg className="w-3.5 h-3.5 text-gray-300 group-hover:text-indigo-400 ml-auto transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          ))}
        </div>

      </div>
    </div>
  );
}