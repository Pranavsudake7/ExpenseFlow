import { useState } from 'react';
import { AlertTriangle, AlertCircle, Loader2 } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  confirmVariant = 'primary',
}) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
    } finally {
      setLoading(false);
      onClose();
    }
  };

  const isDanger = confirmVariant === 'danger';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="flex flex-col items-center text-center py-3">
        <div
          className={`flex items-center justify-center w-14 h-14 rounded-2xl mb-4 border transition-transform duration-300 hover:scale-105 ${
            isDanger
              ? 'bg-rose-500/15 border-rose-500/30 text-rose-500 shadow-glow-orange'
              : 'bg-brand-500/15 border-brand-500/30 text-brand-500 shadow-glow-orange'
          }`}
        >
          {isDanger ? (
            <AlertTriangle className="w-7 h-7 stroke-[2.2]" />
          ) : (
            <AlertCircle className="w-7 h-7 stroke-[2.2]" />
          )}
        </div>
        <p className="text-sm font-body text-slate-600 dark:text-slate-300 mb-6 leading-relaxed max-w-xs">
          {message}
        </p>
        <div className="flex items-center gap-3 w-full">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-5 py-3 rounded-full border border-cream-200 dark:border-navy-700 bg-cream-50 dark:bg-navy-800 text-slate-700 dark:text-cream-100 hover:bg-cream-200 dark:hover:bg-navy-700 font-medium text-sm transition-all active:scale-95 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-full font-display font-bold text-sm text-white shadow-pill-orange transition-all duration-200 active:scale-95 disabled:opacity-50 ${
              isDanger
                ? 'bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 hover:shadow-lg hover:shadow-rose-500/25'
                : 'bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 hover:shadow-glow-orange-lg'
            }`}
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
}
