/**
 * Format duration in seconds as mm:ss (e.g. 234 -> "03:54").
 */
export function formatDuration(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Format playlist count and total duration (e.g. "8 songs · 32 min").
 */
export function formatPlaylistSummary(songs = []) {
  const count = songs.length;
  const totalSeconds = songs.reduce((sum, song) => sum + (Number(song?.duration) || 0), 0);
  const totalMinutes = totalSeconds === 0 ? 0 : Math.max(1, Math.round(totalSeconds / 60));
  const songLabel = count === 1 ? '1 song' : `${count} songs`;
  return `${songLabel} · ${totalMinutes} min`;
}

const GENRE_STYLES = {
  Synthwave: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/25',
  'Lo-Fi': 'bg-amber-500/15 text-amber-300 border-amber-500/25',
  'Indie Rock': 'bg-rose-500/15 text-rose-300 border-rose-500/25',
  Jazz: 'bg-sky-500/15 text-sky-300 border-sky-500/25',
  Electronic: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25',
  Pop: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
};

export function getGenreBadgeClass(genre) {
  return (
    GENRE_STYLES[genre] ||
    'bg-slate-500/15 text-slate-300 border-slate-500/25'
  );
}
