/**
 * Footer.jsx
 */
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 font-bold text-lg text-primary-700 mb-2">
              <span>🛍️</span> ShopX
            </div>
            <p className="text-sm text-gray-500 leading-relaxed">
              Votre boutique en ligne moderne. Qualité, rapidité et confiance.
            </p>
          </div>

          {/* Liens */}
          <div>
            <h4 className="text-sm font-semibold text-gray-800 mb-3">Navigation</h4>
            <ul className="space-y-2">
              {[['/', 'Accueil'], ['/orders', 'Mes commandes'], ['/cart', 'Mon panier'], ['/profile', 'Profil']].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="text-sm text-gray-500 hover:text-primary-600 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold text-gray-800 mb-3">Contact</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li>📧 support@shopx.ma</li>
              <li>📞 +212 6 00 00 00 00</li>
              <li>📍 Casablanca, Maroc</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-100 mt-8 pt-6 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} ShopX. Tous droits réservés.
        </div>
      </div>
    </footer>
  )
}