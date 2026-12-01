import { useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const sizeClasses = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

export default function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  const handleEscape = useCallback(
    (e) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleEscape]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Blurred Backdrop Overlay */}
      <div
        className="fixed inset-0 bg-navy-950/70 backdrop-blur-md animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* 3D Modal Panel */}
      <div
        className={`
          relative w-full ${sizeClasses[size]} bg-cream-50 dark:bg-navy-900
          rounded-3xl shadow-3d-dark border border-cream-200 dark:border-navy-700
          transform transition-all duration-200
          animate-in fade-in zoom-in-95 duration-200
          max-h-[90vh] flex flex-col z-10 overflow-hidden
        `}
      >
        {/* Subtle Ambient Glow inside modal */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-[80px] pointer-events-none" />

        {/* Header */}
        {title && (
          <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-cream-200/80 dark:border-navy-750/80 relative z-10">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold font-display text-slate-900 dark:text-cream-50 tracking-tight">
                {title}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-cream-50 hover:bg-cream-200 dark:hover:bg-navy-800 transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 relative z-10">{children}</div>
      </div>
    </div>,
    document.body
  );
}
