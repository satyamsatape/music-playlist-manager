import { ListMusic, Pencil, Trash2 } from 'lucide-react';
import { Button } from './ui/Button';

/**
 * Reusable PlaylistCard displaying playlist title, summary, active highlight,
 * and quick rename/delete actions.
 */
export function PlaylistCard({
  playlist,
  summaryText,
  isActive,
  onSelect,
  onRename,
  onDelete,
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(playlist.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(playlist.id);
        }
      }}
      aria-pressed={isActive}
      className={`group flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
        isActive
          ? 'border-indigo-500/50 bg-indigo-500/12 shadow-sm shadow-indigo-500/10'
          : 'border-slate-800/80 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-800/60'
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
            isActive
              ? 'bg-indigo-500 text-white shadow-sm shadow-indigo-500/30'
              : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700 group-hover:text-slate-200'
          }`}
        >
          <ListMusic className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p
            className={`truncate text-sm font-medium ${
              isActive ? 'text-white' : 'text-slate-200'
            }`}
          >
            {playlist.name}
          </p>
          <p className="truncate text-xs text-slate-400">{summaryText}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-0.5 sm:opacity-80 sm:group-hover:opacity-100">
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Rename ${playlist.name}`}
          title="Rename playlist"
          onClick={(e) => {
            e.stopPropagation();
            onRename(playlist);
          }}
          className="h-7 w-7 text-slate-400 hover:text-indigo-300"
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Delete ${playlist.name}`}
          title="Delete playlist"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(playlist);
          }}
          className="h-7 w-7 text-slate-400 hover:text-rose-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
