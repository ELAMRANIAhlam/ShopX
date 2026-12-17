import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { Loader2, AlertCircle, SlidersHorizontal, ChevronRight, ChevronLeft, PackageX } from 'lucide-react';

const ITEMS_PER_PAGE = 12;

const SORT_OPTIONS = [
  { value: 'default', label: 'Pertinence' },
  { value: 'price-asc', label: 'Prix : croissant' },
  { value: 'price-desc', label: 'Prix : décroissant' },
  { value: 'name-asc', label: 'Nom : A à Z' },
];

const CategoryPage = () => {
  const { id } = useParams();

  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [sortOption, setSortOption] = useState('default');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchCategoryData = async () => {
      setLoading(true);
      setError('');
      try {
        const [categoryRes, productsRes] = await Promise.all([
          api.get(`/api/categories/${id}`), // ADAPT
          api.get(`/api/products?categoryId=${id}`), // ADAPT: paramètre selon votre backend
        ]);
        setCategory(categoryRes.data);
        const list = productsRes.data?.content ?? productsRes.data ?? [];
        setProducts(list);
      } catch (err) {
        setError('Impossible de charger les produits de cette catégorie.');
      } finally {
        setLoading(false);
      }
    };
    fetchCategoryData();
    setCurrentPage(1);
  }, [id]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (priceRange.min !== '') {
      result = result.filter((p) => Number(p.price) >= Number(priceRange.min));
    }
    if (priceRange.max !== '') {
      result = result.filter((p) => Number(p.price) <= Number(priceRange.max));
    }

    switch (sortOption) {
      case 'price-asc':
        result.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case 'price-desc':
        result.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case 'name-asc':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }

    return result;
  }, [products, sortOption, priceRange]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePriceChange = (e) => {
    setPriceRange({ ...priceRange, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  const handleSortChange = (e) => {
    setSortOption(e.target.value);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setPriceRange({ min: '', max: '' });
    setSortOption('default');
    setCurrentPage(1);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-600 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-slate-500 mb-4">
        <Link to="/" className="hover:text-cyan-600">Accueil</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/products" className="hover:text-cyan-600">Produits</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-700 font-medium">{category?.name || 'Catégorie'}</span>
      </nav>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{category?.name || 'Catégorie'}</h1>
          <p className="text-sm text-slate-500 mt-1">
            {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''}
          </p>
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="lg:hidden inline-flex items-center gap-2 border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filtres
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
        {/* Filters sidebar */}
        <aside className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-6 lg:sticky lg:top-24">
            <div>
              <h3 className="text-sm font-semibold text-slate-800 mb-3">Trier par</h3>
              <select
                value={sortOption}
                onChange={handleSortChange}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-800 mb-3">Fourchette de prix (MAD)</h3>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  name="min"
                  min="0"
                  placeholder="Min"
                  value={priceRange.min}
                  onChange={handlePriceChange}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                />
                <span className="text-slate-400">—</span>
                <input
                  type="number"
                  name="max"
                  min="0"
                  placeholder="Max"
                  value={priceRange.max}
                  onChange={handlePriceChange}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                />
              </div>
            </div>

            <button
              onClick={resetFilters}
              className="w-full text-sm font-medium text-cyan-600 hover:text-cyan-700 text-left"
            >
              Réinitialiser les filtres
            </button>
          </div>
        </aside>

        {/* Products grid */}
        <div>
          {paginatedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-20 bg-white rounded-2xl border border-slate-200">
              <PackageX className="w-12 h-12 text-slate-300 mb-4" />
              <h2 className="text-lg font-semibold text-slate-700 mb-1">Aucun produit trouvé</h2>
              <p className="text-sm text-slate-500 max-w-sm">
                Essayez de modifier vos filtres pour voir plus de résultats.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border border-slate-300 text-slate-600 disabled:opacity-40 hover:bg-slate-50 transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition ${
                        currentPage === page
                          ? 'bg-cyan-600 text-white'
                          : 'border border-slate-300 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border border-slate-300 text-slate-600 disabled:opacity-40 hover:bg-slate-50 transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryPage;