import { X } from 'lucide-react';
import { forwardRef, useId } from 'react';

/**
 * Reusable Input component supporting label, leading icon, clear button, and validation errors.
 */
export const Input = forwardRef(function Input(
  {
    label,
    error,
    leftIcon,
    onClear,
    value,
    id,
    className = '',
    inputClassName = '',
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const hasClear = Boolean(onClear && value);

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 flex items-center text-slate-400">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          value={value}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-xl border bg-slate-900/90 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 ${
            leftIcon ? 'pl-9' : 'pl-3.5'
          } ${hasClear ? 'pr-9' : 'pr-3.5'} ${
            error
              ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/25'
              : 'border-slate-700/80 focus:border-indigo-500 focus:ring-indigo-500/25'
          } ${inputClassName}`}
          {...props}
        />
        {hasClear && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear input"
            className="absolute right-2.5 flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs font-medium text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
});
