/**
 * UI.jsx — Composants UI réutilisables
 * LoadingSpinner, Badge, Modal, Table, Pagination, Alert, EmptyState, ConfirmDialog
 */
import { useEffect } from 'react'

/* ════════════════════════════════════════════
   LOADING SPINNER
════════════════════════════════════════════ */
export function LoadingSpinner({ size = 'md', center = false, text = '' }) {
  const sizes = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' }
  const spinner = (
    <div className="flex flex-col items-center gap-3">
      <svg
        className={`animate-spin text-primary-600 ${sizes[size]}`}
        xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
      >
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      {text && <p className="text-sm text-gray-500">{text}</p>}
    </div>
  )
  if (center) return <div className="flex items-center justify-center py-20">{spinner}</div>
  return spinner
}

/* ════════════════════════════════════════════
   BADGE
════════════════════════════════════════════ */
const badgeVariants = {
  success: 'bg-green-100 text-green-700',
  warning: 'bg-yellow-100 text-yellow-700',
  danger:  'bg-red-100 text-red-700',
  info:    'bg-blue-100 text-blue-700',
  default: 'bg-gray-100 text-gray-600',
}

export function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span className={`badge ${badgeVariants[variant]} ${className}`}>
      {children}
    </span>
  )
}

/** Badge selon le statut d'une commande */
export function OrderStatusBadge({ status }) {
  const map = {
    PENDING:    { label: 'En attente',  variant: 'warning' },
    CONFIRMED:  { label: 'Confirmée',   variant: 'info'    },
    PROCESSING: { label: 'En cours',    variant: 'info'    },
    SHIPPED:    { label: 'Expédiée',    variant: 'info'    },
    DELIVERED:  { label: 'Livrée',      variant: 'success' },
    CANCELLED:  { label: 'Annulée',     variant: 'danger'  },
  }
  const cfg = map[status] || { label: status, variant: 'default' }
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>
}

/* ════════════════════════════════════════════
   MODAL
════════════════════════════════════════════ */
export function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  const sizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Panel */}
      <div className={`relative bg-white rounded-2xl shadow-2xl w-full ${sizes[size]} animate-fade-in`}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        {/* Content */}
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════
   CONFIRM DIALOG
════════════════════════════════════════════ */
export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirmer', danger = false }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <p className="text-sm text-gray-600 mb-6">{message}</p>
      <div className="flex gap-3 justify-end">
        <button className="btn-secondary" onClick={onClose}>Annuler</button>
        <button
          className={danger ? 'btn-danger' : 'btn-primary'}
          onClick={() => { onConfirm(); onClose() }}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

/* ════════════════════════════════════════════
   TABLE
════════════════════════════════════════════ */
export function Table({ columns, data, loading, emptyMessage = 'Aucune donnée' }) {
  if (loading) return <LoadingSpinner center text="Chargement..." />

  return (
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} style={{ width: col.width }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {!data?.length ? (
            <tr>
              <td colSpan={columns.length} className="text-center py-12 text-gray-400">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr key={row.id || i}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

/* ════════════════════════════════════════════
   PAGINATION
════════════════════════════════════════════ */
export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, i) => i)

  return (
    <div className="flex items-center justify-center gap-1 mt-6">
      <button
        className="btn-secondary btn-sm"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 0}
      >
        ← Préc
      </button>

      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors
            ${p === page
              ? 'bg-primary-600 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
        >
          {p + 1}
        </button>
      ))}

      <button
        className="btn-secondary btn-sm"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages - 1}
      >
        Suiv →
      </button>
    </div>
  )
}

/* ════════════════════════════════════════════
   ALERT
════════════════════════════════════════════ */
export function Alert({ type = 'info', message, onClose }) {
  if (!message) return null
  const styles = {
    info:    'bg-blue-50 border-blue-200 text-blue-700',
    success: 'bg-green-50 border-green-200 text-green-700',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    error:   'bg-red-50 border-red-200 text-red-700',
  }
  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border text-sm ${styles[type]}`}>
      <span className="flex-1">{message}</span>
      {onClose && (
        <button onClick={onClose} className="opacity-60 hover:opacity-100">✕</button>
      )}
    </div>
  )
}

/* ════════════════════════════════════════════
   EMPTY STATE
════════════════════════════════════════════ */
export function EmptyState({ icon = '📭', title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-800 mb-1">{title}</h3>
      {description && <p className="text-sm text-gray-500 mb-6 max-w-sm">{description}</p>}
      {action}
    </div>
  )
}

/* ════════════════════════════════════════════
   STAT CARD (Dashboard)
════════════════════════════════════════════ */
export function StatCard({ label, value, icon, color = 'blue', change }) {
  const colors = {
    blue:   'bg-blue-50 text-blue-600',
    green:  'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600',
  }
  return (
    <div className="card flex items-center gap-4">
      <div className={`p-3 rounded-xl text-2xl ${colors[color]}`}>{icon}</div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {change !== undefined && (
          <p className={`text-xs mt-0.5 ${change >= 0 ? 'text-green-600' : 'text-red-500'}`}>
            {change >= 0 ? '▲' : '▼'} {Math.abs(change)}% vs mois dernier
          </p>
        )}
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════
   PRICE FORMAT HELPER
════════════════════════════════════════════ */
export function formatPrice(amount, currency = 'MAD') {
  return new Intl.NumberFormat('fr-MA', {
    style: 'currency', currency, minimumFractionDigits: 2,
  }).format(amount)
}