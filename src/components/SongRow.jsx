import {
  ArrowDown,
  ArrowUp,
  Check,
  GripVertical,
  Pause,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { formatDuration, getGenreBadgeClass } from '../utils/formatters';
import { Button } from './ui/Button';

/**
 * Animated equalizer indicator shown for the active playing track.
 */
function EqualizerIcon({ isPlaying }) {
  return (
    <span
      className="flex h-3.5 w-3.5 items-end justify-center gap-0.5"
      aria-hidden="true"
    >
      <span
        className={`w-0.5 rounded-full bg-indigo-400 ${
          isPlaying ? 'h-full eq-bar-1' : 'h-1.5'
        }`}
      />
      <span
        className={`w-0.5 rounded-full bg-indigo-400 ${
          isPlaying ? 'h-full eq-bar-2' : 'h-2.5'
        }`}
      />
      <span
        className={`w-0.5 rounded-full bg-indigo-400 ${
          isPlaying ? 'h-full eq-bar-3' : 'h-1.5'
        }`}
      />
    </span>
  );
}

/**
 * Reusable SongRow used across both the Song Library and Playlist Tracklist.
 * Supports playback toggle, adding to playlist, reordering (up/down + drag/drop), and removing.
 */
export function SongRow({
  song,
  index,
  isCurrent = false,
  isPlaying = false,
  onPlay,
  // Library mode props
  onAdd,
  isAdded = false,
  disableAdd = false,
  // Playlist mode props
  onMoveUp,
  onMoveDown,
  canMoveUp = false,
  canMoveDown = false,
  onRemove,
  draggable = false,
  isDragOver = false,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}) {
  const isPlaylistMode = Boolean(onRemove || onMoveUp || onMoveDown);

  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className={`group flex items-center gap-2 sm:gap-3 rounded-xl border px-2.5 sm:px-3 py-2.5 transition-all duration-150 ${
        isDragOver
          ? 'border-indigo-400 bg-indigo-500/15 ring-1 ring-indigo-400/50'
          : isCurrent
          ? 'border-indigo-500/40 bg-indigo-500/10'
          : 'border-slate-800/80 bg-slate-900/50 hover:border-slate-700/80 hover:bg-slate-800/50'
      }`}
    >
      {/* Optional drag handle & track number in playlist mode */}
      {isPlaylistMode && (
        <div className="flex shrink-0 items-center gap-1">
          {draggable && (
            <span
              className="hidden sm:inline-flex cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-400"
              title="Drag to reorder"
              aria-hidden="true"
            >
              <GripVertical className="h-4 w-4" />
            </span>
          )}
          {typeof index === 'number' && (
            <span className="w-5 text-center text-xs font-medium tabular-nums text-slate-500">
              {index + 1}
            </span>
          )}
        </div>
      )}

      {/* Play / Pause trigger */}
      <button
        type="button"
        onClick={() => onPlay(song)}
        aria-label={
          isCurrent && isPlaying ? `Pause ${song.title}` : `Play ${song.title}`
        }
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
          isCurrent
            ? 'border-indigo-400/40 bg-indigo-500/20 text-indigo-300'
            : 'border-slate-700/70 bg-slate-800/80 text-slate-300 hover:border-indigo-500/40 hover:bg-indigo-500/20 hover:text-white'
        }`}
      >
        {isCurrent ? (
          isPlaying ? (
            <span className="group-hover:hidden">
              <EqualizerIcon isPlaying />
            </span>
          ) : (
            <Play className="h-4 w-4 fill-current" />
          )
        ) : (
          <Play className="h-4 w-4 fill-current" />
        )}
        {isCurrent && isPlaying && (
          <Pause className="hidden h-4 w-4 fill-current group-hover:block" />
        )}
      </button>

      {/* Song info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p
            className={`truncate text-sm font-medium ${
              isCurrent ? 'text-indigo-300' : 'text-slate-100'
            }`}
          >
            {song.title}
          </p>
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-400">
          <span className="truncate">{song.artist}</span>
          {isPlaylistMode && (
            <>
              <span className="hidden sm:inline text-slate-600">·</span>
              <span className="hidden sm:inline truncate text-slate-500">
                {song.genre}
              </span>
            </>
          )}
          <span className="text-slate-600 sm:hidden">·</span>
          <span className="tabular-nums text-slate-400 sm:hidden">
            {formatDuration(song.duration)}
          </span>
        </div>
      </div>

      {/* Genre badge (shown as pill in Song Library) */}
      {!isPlaylistMode && (
        <span
          className={`hidden sm:inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${getGenreBadgeClass(
            song.genre
          )}`}
        >
          {song.genre}
        </span>
      )}

      {/* Duration */}
      <span className="hidden sm:inline-block w-12 shrink-0 text-right text-xs font-medium tabular-nums text-slate-400">
        {formatDuration(song.duration)}
      </span>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-1">
        {onAdd && (
          <Button
            variant={isAdded ? 'successSubtle' : 'secondary'}
            size="xs"
            disabled={isAdded || disableAdd}
            onClick={() => onAdd(song)}
            aria-label={
              isAdded
                ? `${song.title} already in playlist`
                : `Add ${song.title} to playlist`
            }
          >
            {isAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </>
            )}
          </Button>
        )}

        {isPlaylistMode && (
          <>
            <Button
              variant="ghost"
              size="icon"
              disabled={!canMoveUp}
              onClick={onMoveUp}
              aria-label={`Move ${song.title} up`}
              title="Move up"
              className="h-7 w-7 text-slate-400 hover:text-slate-100"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              disabled={!canMoveDown}
              onClick={onMoveDown}
              aria-label={`Move ${song.title} down`}
              title="Move down"
              className="h-7 w-7 text-slate-400 hover:text-slate-100"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onRemove}
              aria-label={`Remove ${song.title} from playlist`}
              title="Remove from playlist"
              className="h-7 w-7 text-slate-400 hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
