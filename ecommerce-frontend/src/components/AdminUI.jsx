// ─────────────────────────────────────────────
//  AdminUI.jsx – Shared reusable components
// ─────────────────────────────────────────────

export const LoadingSpinner = () => (
  <div className="flex items-center justify-center h-64">
    <div className="relative">
      <div className="w-12 h-12 rounded-full border-2 border-slate-700 border-t-cyan-400 animate-spin" />
      <div className="w-12 h-12 rounded-full border-2 border-transparent border-b-cyan-400/30 animate-spin absolute inset-0" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
    </div>
  </div>
);

export const Badge = ({ status }) => {
  const map = {
    PENDING:    'bg-amber-400/10 text-amber-400 border-amber-400/20',
    PROCESSING: 'bg-blue-400/10 text-blue-400 border-blue-400/20',
    SHIPPED:    'bg-purple-400/10 text-purple-400 border-purple-400/20',
    DELIVERED:  'bg-emerald-400/10 text-emerald-400 border-emerald-400/20',
    CANCELLED:  'bg-red-400/10 text-red-400 border-red-400/20',
    CLIENT:     'bg-slate-400/10 text-slate-400 border-slate-400/20',
    ADMIN:      'bg-cyan-400/10 text-cyan-400 border-cyan-400/20',
  };
  const label = {
    PENDING: 'En attente', PROCESSING: 'En cours', SHIPPED: 'Expédiée',
    DELIVERED: 'Livrée', CANCELLED: 'Annulée', CLIENT: 'Client', ADMIN: 'Admin',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border tracking-wide ${map[status] || 'bg-slate-700 text-slate-300 border-slate-600'}`}>
      {label[status] || status}
    </span>
  );
};

export const PageHeader = ({ title, subtitle, icon }) => (
  <div className="mb-8">
    <div className="flex items-center gap-3 mb-1">
      <span className="text-cyan-400 text-2xl">{icon}</span>
      <h1 className="text-2xl font-bold text-white tracking-tight">{title}</h1>
    </div>
    {subtitle && <p className="text-slate-400 text-sm ml-9">{subtitle}</p>}
    <div className="mt-4 h-px bg-gradient-to-r from-cyan-400/40 via-slate-600 to-transparent" />
  </div>
);

export const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-slate-800 border border-slate-700 rounded-xl shadow-2xl w-full max-w-md mx-4 p-6 animate-[fadeInScale_0.2s_ease-out]">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors text-xl leading-none">×</button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const ConfirmModal = ({ isOpen, onClose, onConfirm, message }) => (
  <Modal isOpen={isOpen} onClose={onClose} title="Confirmation">
    <p className="text-slate-300 mb-6">{message}</p>
    <div className="flex gap-3 justify-end">
      <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg bg-slate-700 text-slate-300 hover:bg-slate-600 transition-colors">Annuler</button>
      <button onClick={onConfirm} className="px-4 py-2 text-sm rounded-lg bg-red-500/80 text-white hover:bg-red-500 transition-colors font-medium">Confirmer</button>
    </div>
  </Modal>
);

export const EmptyState = ({ message = "Aucun élément trouvé" }) => (
  <div className="flex flex-col items-center justify-center py-16 text-slate-500">
    <div className="text-4xl mb-3 opacity-40">⬜</div>
    <p className="text-sm">{message}</p>
  </div>
);

export const ActionButton = ({ onClick, variant = 'default', size = 'sm', children, disabled = false }) => {
  const variants = {
    default:  'bg-slate-700 text-slate-200 hover:bg-slate-600 border border-slate-600',
    primary:  'bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 border border-cyan-500/30',
    danger:   'bg-red-500/15 text-red-400 hover:bg-red-500/25 border border-red-500/20',
    success:  'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/20',
  };
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2 text-sm' };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 rounded-lg font-medium transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]}`}
    >
      {children}
    </button>
  );
};