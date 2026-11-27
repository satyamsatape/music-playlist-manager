import { X } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from './Button';

const SIZE_MAP = {
  sm: 'max-w-md',
  md: 'max-w-lg',
};

/**
 * Reusable accessible Modal dialog with Escape key and backdrop close.
 */
export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'sm',
}) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`relative z-10 w-full ${
          SIZE_MAP[size] || SIZE_MAP.sm
        } rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 shadow-2xl shadow-black/60`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3
              id="modal-title"
              className="text-lg font-semibold text-slate-100"
            >
              {title}
            </h3>
            {description && (
              <p className="mt-1 text-sm text-slate-400">{description}</p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close modal"
            className="-mr-1 -mt-1 text-slate-400"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {children && <div className="mt-4">{children}</div>}

        {footer && (
          <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
