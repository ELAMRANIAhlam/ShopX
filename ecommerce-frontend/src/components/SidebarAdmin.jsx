/**
 * SidebarAdmin.jsx — Sidebar du dashboard administrateur
 */
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/admin',            label: 'Dashboard',    icon: '📊', exact: true },
  { to: '/admin/orders',     label: 'Commandes',    icon: '📦' },
  { to: '/admin/products',   label: 'Produits',     icon: '🏷️' },
  { to: '/admin/categories', label: 'Catégories',   icon: '🗂️' },
  { to: '/admin/users',      label: 'Utilisateurs', icon: '👥' },
]

export default function SidebarAdmin() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="w-64 min-h-screen bg-white border-r border-gray-100 flex flex-col">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-100">
        <NavLink to="/" className="flex items-center gap-2 font-bold text-lg text-primary-700">
          <span className="text-xl">🛍️</span> ShopX
        </NavLink>
        <p className="text-xs text-gray-400 mt-0.5">Administration</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.exact}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <span>{link.icon}</span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Profil + Déconnexion */}
      <div className="px-3 py-4 border-t border-gray-100 space-y-1">
        <NavLink to="/profile" className="sidebar-link">
          <span>👤</span> <span>Mon profil</span>
        </NavLink>
        <NavLink to="/" className="sidebar-link">
          <span>🏪</span> <span>Voir la boutique</span>
        </NavLink>
        <button
          onClick={handleLogout}
          className="sidebar-link w-full text-red-500 hover:bg-red-50 hover:text-red-700"
        >
          <span>🚪</span> <span>Déconnexion</span>
        </button>
      </div>

      {/* Badge utilisateur */}
      <div className="px-4 pb-4">
        <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl">
          <div className="h-8 w-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-bold">
            {user?.firstName?.[0] || 'A'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-800 truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}