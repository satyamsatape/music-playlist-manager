import {
  Disc3,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatDuration, getGenreBadgeClass } from '../utils/formatters';
import { Button } from './ui/Button';

/**
 * Reusable Now Playing bar anchored at the bottom of the viewport.
 */
export function PlayerBar({
  currentSong,
  isPlaying,
  elapsedSeconds,
  queueLabel,
  hasPrevious,
  hasNext,
  volume,
  isMuted,
  onTogglePlay,
  onPrevious,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
}) {
  const duration = currentSong?.duration || 0;
  const progressPercent =
    duration > 0 ? Math.min(100, (elapsedSeconds / duration) * 100) : 0;

  return (
    <footer
      aria-label="Now Playing"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-800/90 bg-slate-950/95 backdrop-blur-xl"
    >
      {/* Thin interactive progress bar at top edge for mobile & desktop */}
      <div
        className="group relative h-1 w-full cursor-pointer bg-slate-800"
        onClick={(e) => {
          if (!currentSong || !duration || !onSeek) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
          onSeek(Math.floor(ratio * duration));
        }}
        role="progressbar"
        aria-label="Track progress"
        aria-valuemin={0}
        aria-valuemax={duration}
        aria-valuenow={elapsedSeconds}
      >
        <div
          className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 transition-[width] duration-200"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-3 py-2.5 sm:px-6 sm:py-3">
        {/* Left: Current Track Info */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              currentSong
                ? 'border-indigo-500/40 bg-gradient-to-br from-indigo-500/25 to-violet-500/25 text-indigo-300'
                : 'border-slate-800 bg-slate-900 text-slate-600'
            }`}
          >
            <Disc3
              className={`h-5 w-5 ${isPlaying && currentSong ? 'animate-spin' : ''}`}
              style={isPlaying && currentSong ? { animationDuration: '4s' } : undefined}
            />
          </div>

          {currentSong ? (
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-semibold text-slate-100">
                  {currentSong.title}
                </p>
                <span
                  className={`hidden md:inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${getGenreBadgeClass(
                    currentSong.genre
                  )}`}
                >
                  {currentSong.genre}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <span className="truncate">{currentSong.artist}</span>
                {queueLabel && (
                  <>
                    <span className="hidden sm:inline text-slate-600">·</span>
                    <span className="hidden sm:inline truncate text-slate-500">
                      {queueLabel}
                    </span>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-400">
                Nothing playing
              </p>
              <p className="truncate text-xs text-slate-500">
                Select any song to start playback
              </p>
            </div>
          )}
        </div>

        {/* Center: Transport Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Button
            variant="ghost"
            size="icon"
            disabled={!currentSong || !hasPrevious}
            onClick={onPrevious}
            aria-label="Previous track"
            title="Previous track"
            className="text-slate-300 hover:text-white"
          >
            <SkipBack className="h-4 w-4 fill-current" />
          </Button>

          <Button
            variant="primary"
            size="iconLg"
            disabled={!currentSong}
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 translate-x-0.5 fill-current" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            disabled={!currentSong || !hasNext}
            onClick={onNext}
            aria-label="Next track"
            title="Next track"
            className="text-slate-300 hover:text-white"
          >
            <SkipForward className="h-4 w-4 fill-current" />
          </Button>
        </div>

        {/* Right: Volume + Elapsed / Total time */}
        <div className="flex shrink-0 sm:flex-1 items-center justify-end gap-2 sm:gap-3 text-xs font-medium tabular-nums text-slate-400">
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleMute}
              aria-label={isMuted || volume === 0 ? 'Unmute audio' : 'Mute audio'}
              title={isMuted || volume === 0 ? 'Unmute' : 'Mute'}
              className="h-7 w-7 text-slate-400 hover:text-slate-100"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </Button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(Number.parseFloat(e.target.value))}
              aria-label="Volume"
              className="hidden md:block h-1.5 w-20 cursor-pointer accent-indigo-500"
            />
          </div>

          <div className="hidden sm:flex items-center gap-1.5">
            {currentSong ? (
              <>
                <span className="text-slate-200">{formatDuration(elapsedSeconds)}</span>
                <span className="text-slate-600">/</span>
                <span>{formatDuration(currentSong.duration)}</span>
              </>
            ) : (
              <span>00:00 / 00:00</span>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
