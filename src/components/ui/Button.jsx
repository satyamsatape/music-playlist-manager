const VARIANT_CLASSES = {
  primary:
    'bg-indigo-500 text-white hover:bg-indigo-400 active:bg-indigo-600 shadow-sm shadow-indigo-500/20 disabled:bg-indigo-500/40 disabled:text-white/60',
  secondary:
    'bg-slate-800 text-slate-100 border border-slate-700 hover:bg-slate-700/90 hover:border-slate-600 active:bg-slate-800 disabled:opacity-50',
  ghost:
    'bg-transparent text-slate-300 hover:bg-slate-800/80 hover:text-white active:bg-slate-800 disabled:opacity-40',
  danger:
    'bg-rose-600 text-white hover:bg-rose-500 active:bg-rose-700 shadow-sm shadow-rose-600/20 disabled:bg-rose-600/40',
  successSubtle:
    'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 disabled:opacity-90',
};

const SIZE_CLASSES = {
  xs: 'h-7 px-2.5 text-xs gap-1 rounded-lg',
  sm: 'h-8 px-3 text-xs font-medium gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm font-medium gap-2 rounded-xl',
  icon: 'h-8 w-8 p-0 rounded-lg justify-center',
  iconLg: 'h-10 w-10 p-0 rounded-full justify-center',
};

/**
 * Reusable Button component with consistent variants, sizes, and focus states.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:cursor-not-allowed select-none shrink-0 ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
