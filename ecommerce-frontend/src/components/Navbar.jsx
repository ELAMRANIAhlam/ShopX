import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Heart, ShoppingCart, Search, Moon, Menu, X, ChevronDown, UserRound } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const { totalItems } = useCart()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const links = [{ to: '/products', label: 'Categories' }, { to: '/products?sort=newest', label: 'New Arrivals' }, { to: '/products', label: 'Deals' }]
  const submitSearch = (e) => { e.preventDefault(); if (query.trim()) navigate(`/products?search=${encodeURIComponent(query.trim())}`) }
  const initial = (user?.fullName || user?.email || 'A').charAt(0).toUpperCase()
  return <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#0a101d]/90 backdrop-blur-xl">
    <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-5 px-4 sm:px-6 lg:px-8">
      <Link to="/" className="flex shrink-0 items-center gap-2 text-white"><span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-600 shadow-lg shadow-blue-600/30">✣</span><span className="display-font text-xl font-bold">ShopX</span></Link>
      <nav className="hidden items-center gap-5 lg:flex">{links.map((link) => <NavLink key={link.label} to={link.to} className="text-sm text-slate-400 transition hover:text-white">{link.label}</NavLink>)}{isAdmin && <NavLink to="/admin" className="text-sm text-slate-400 transition hover:text-white">Admin Dashboard</NavLink>}</nav>
      <form onSubmit={submitSearch} className="ml-auto hidden min-w-0 max-w-[330px] flex-1 md:block"><div className="flex items-center rounded-lg border border-slate-700 bg-slate-800/80 px-3 text-slate-500 focus-within:border-blue-500"><Search className="mr-2 h-4 w-4"/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search high-tech gadgets, smartphones, audio..." className="w-full bg-transparent py-2 text-xs text-slate-200 outline-none placeholder:text-slate-500"/></div></form>
      <div className="ml-auto flex items-center gap-1 sm:gap-2 md:ml-0">
        <Link aria-label="Wishlist" to="/wishlist" className="relative rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"><Heart className="h-5 w-5"/><span className="absolute -right-0.5 -top-0.5 grid h-3.5 w-3.5 place-items-center rounded-full bg-blue-600 text-[9px] text-white">2</span></Link>
        <Link aria-label="Cart" to="/cart" className="relative rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"><ShoppingCart className="h-5 w-5"/>{totalItems > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-3.5 w-3.5 place-items-center rounded-full bg-blue-600 text-[9px] text-white">{totalItems > 9 ? '9+' : totalItems}</span>}</Link>
        <button aria-label="Toggle theme" className="hidden rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white sm:block"><Moon className="h-5 w-5"/></button>
        {user ? <div className="relative"><button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-1 rounded-lg p-1.5 text-slate-300 hover:bg-slate-800"><span className="grid h-8 w-8 place-items-center rounded-full border border-blue-400/50 bg-slate-700 text-sm font-semibold text-blue-200">{initial}</span><ChevronDown className="hidden h-4 w-4 sm:block"/></button>{profileOpen && <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-700 bg-slate-900 p-1 shadow-2xl"><Link onClick={() => setProfileOpen(false)} to="/profile" className="block rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">Profile</Link><Link onClick={() => setProfileOpen(false)} to="/orders" className="block rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">Orders</Link><button onClick={() => { logout(); navigate('/login') }} className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-300 hover:bg-slate-800">Logout</button></div>}</div> : <Link to="/login" className="hidden items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-blue-500 sm:flex"><UserRound className="h-4 w-4"/> Account</Link>}
        <button aria-label="Open menu" onClick={() => setOpen(!open)} className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 lg:hidden">{open ? <X className="h-5 w-5"/> : <Menu className="h-5 w-5"/>}</button>
      </div>
    </div>
    {open && <div className="border-t border-slate-800 bg-[#0a101d] px-4 py-4 lg:hidden"><form onSubmit={submitSearch} className="mb-3 flex items-center rounded-lg border border-slate-700 px-3"><Search className="mr-2 h-4 w-4 text-slate-500"/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products..." className="w-full bg-transparent py-2 text-sm text-white outline-none"/></form>{links.map((link) => <Link onClick={() => setOpen(false)} key={link.label} to={link.to} className="block rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-slate-800">{link.label}</Link>)}</div>}
  </header>
}
