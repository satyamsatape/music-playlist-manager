import { AlertCircle, Disc, Loader2, Search, SearchX } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SongRow } from './SongRow';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { StateDisplay } from './ui/StateDisplay';

/**
 * Song Library panel with search, genre filter, loading/error/empty states,
 * playback trigger, and single-click Add to active playlist.
 */
export function SongLibrary({
  songs,
  isLoading,
  error,
  onRetry,
  activePlaylist,
  currentSongId,
  isPlaying,
  onPlaySong,
  onAddSong,
  onCreatePlaylist,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');

  const genres = useMemo(() => {
    const unique = Array.from(new Set(songs.map((song) => song.genre))).sort();
    return ['All', ...unique];
  }, [songs]);

  const filteredSongs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return songs.filter((song) => {
      const matchesGenre =
        selectedGenre === 'All' || song.genre === selectedGenre;
      if (!matchesGenre) return false;
      if (!query) return true;
      return (
        song.title.toLowerCase().includes(query) ||
        song.artist.toLowerCase().includes(query) ||
        song.genre.toLowerCase().includes(query)
      );
    });
  }, [songs, searchQuery, selectedGenre]);

  const activePlaylistSongIds = useMemo(
    () => new Set(activePlaylist?.songIds || []),
    [activePlaylist]
  );

  const hasFilters = searchQuery.trim().length > 0 || selectedGenre !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedGenre('All');
  };

  return (
    <section
      aria-label="Song Library"
      className="flex flex-col rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 sm:p-5"
    >
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-white">Song Library</h2>
          <p className="text-xs text-slate-400">
            {isLoading
              ? 'Loading catalog...'
              : `${filteredSongs.length} of ${songs.length} tracks`}
          </p>
        </div>

        {activePlaylist ? (
          <div className="max-w-full rounded-full border border-slate-700/80 bg-slate-800/70 px-3 py-1 text-xs text-slate-300">
            Adding to:{' '}
            <span className="font-semibold text-indigo-300">
              {activePlaylist.name}
            </span>
          </div>
        ) : (
          <Button variant="secondary" size="xs" onClick={onCreatePlaylist}>
            Create playlist to add songs
          </Button>
        )}
      </div>

      {/* Search & Genre Filters */}
      <div className="mb-4 flex flex-col gap-3">
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onClear={() => setSearchQuery('')}
          placeholder="Search by song title, artist, or genre..."
          aria-label="Search songs"
          leftIcon={<Search className="h-4 w-4" />}
        />

        {!isLoading && !error && genres.length > 1 && (
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Filter by genre"
          >
            {genres.map((genre) => {
              const active = selectedGenre === genre;
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setSelectedGenre(genre)}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-indigo-500 bg-indigo-500/20 text-indigo-200'
                      : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Content States */}
      {isLoading ? (
        <div className="flex flex-col gap-2" aria-busy="true" aria-live="polite">
          <div className="mb-1 flex items-center gap-2 text-xs text-slate-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
            <span>Fetching songs from library...</span>
          </div>
          {[...Array(6)].map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-3 rounded-xl border border-slate-800/60 bg-slate-900/40 px-3 py-2.5 animate-pulse"
            >
              <div className="h-9 w-9 rounded-lg bg-slate-800" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-2/5 rounded bg-slate-800" />
                <div className="h-2.5 w-1/4 rounded bg-slate-800/70" />
              </div>
              <div className="h-6 w-14 rounded-lg bg-slate-800" />
            </div>
          ))}
        </div>
      ) : error ? (
        <StateDisplay
          icon={<AlertCircle className="h-6 w-6 text-rose-400" />}
          title="Could not load song library"
          description={error}
          action={
            <Button variant="secondary" size="sm" onClick={onRetry}>
              Try Again
            </Button>
          }
        />
      ) : songs.length === 0 ? (
        <StateDisplay
          icon={<Disc className="h-6 w-6" />}
          title="Library is empty"
          description="No songs were found in public/songs.json."
        />
      ) : filteredSongs.length === 0 ? (
        <StateDisplay
          icon={<SearchX className="h-6 w-6" />}
          title="No matching songs"
          description="No tracks matched your current search or genre filter."
          action={
            hasFilters && (
              <Button variant="secondary" size="sm" onClick={clearFilters}>
                Clear Filters
              </Button>
            )
          }
        />
      ) : (
        <div className="flex flex-col gap-2">
          {filteredSongs.map((song) => {
            const isAdded = activePlaylistSongIds.has(song.id);
            return (
              <SongRow
                key={song.id}
                song={song}
                isCurrent={currentSongId === song.id}
                isPlaying={isPlaying}
                onPlay={(selected) =>
                  onPlaySong(selected, filteredSongs, 'Song Library')
                }
                onAdd={(selected) => {
                  if (activePlaylist) {
                    onAddSong(activePlaylist.id, selected.id);
                  } else {
                    onCreatePlaylist();
                  }
                }}
                isAdded={isAdded}
                disableAdd={!activePlaylist}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
