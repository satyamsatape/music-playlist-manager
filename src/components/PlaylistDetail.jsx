import { ListMusic, Music2, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { formatPlaylistSummary } from '../utils/formatters';
import { SongRow } from './SongRow';
import { Button } from './ui/Button';
import { StateDisplay } from './ui/StateDisplay';

/**
 * Active Playlist view with summary metadata, play-all, rename/delete,
 * remove song, and reordering via up/down buttons or drag-and-drop.
 */
export function PlaylistDetail({
  playlist,
  playlistSongs,
  currentSongId,
  isPlaying,
  onPlaySong,
  onMoveSong,
  onReorderSongs,
  onRemoveSong,
  onRenamePlaylist,
  onDeletePlaylist,
  onCreatePlaylist,
  onBrowseLibrary,
}) {
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  if (!playlist) {
    return (
      <section
        aria-label="Playlist details"
        className="flex flex-col rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 sm:p-5"
      >
        <StateDisplay
          icon={<ListMusic className="h-6 w-6" />}
          title="No playlist selected"
          description="Create or select a playlist to view tracks, reorder songs, and start listening."
          action={
            <Button variant="primary" size="sm" onClick={onCreatePlaylist}>
              <Plus className="h-4 w-4" />
              Create Playlist
            </Button>
          }
        />
      </section>
    );
  }

  const handleDragStart = (index) => (e) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDragOver = (index) => (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (targetIndex) => (e) => {
    e.preventDefault();
    const sourceIndex =
      draggedIndex !== null
        ? draggedIndex
        : Number.parseInt(e.dataTransfer.getData('text/plain'), 10);

    if (
      Number.isInteger(sourceIndex) &&
      sourceIndex >= 0 &&
      sourceIndex !== targetIndex
    ) {
      onReorderSongs(playlist.id, sourceIndex, targetIndex);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <section
      aria-label={`Playlist: ${playlist.name}`}
      className="flex flex-col rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 sm:p-5"
    >
      {/* Playlist Header */}
      <div className="mb-4 flex flex-col gap-3 border-b border-slate-800/80 pb-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
            Active Playlist
          </p>
          <h2 className="mt-0.5 truncate text-xl font-bold text-white">
            {playlist.name}
          </h2>
          <p className="mt-1 text-xs font-medium text-slate-400">
            {formatPlaylistSummary(playlistSongs)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {playlistSongs.length > 0 && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onPlaySong(playlistSongs[0], playlistSongs, playlist.name)}
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Play All</span>
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onRenamePlaylist(playlist)}
            aria-label={`Rename ${playlist.name}`}
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Rename</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDeletePlaylist(playlist)}
            aria-label={`Delete ${playlist.name}`}
            className="text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </Button>
        </div>
      </div>

      {/* Playlist Tracklist or Empty State */}
      {playlistSongs.length === 0 ? (
        <StateDisplay
          icon={<Music2 className="h-6 w-6" />}
          title="This playlist is empty"
          description="Add tracks from the Song Library using the + Add button. Each song can only be added once."
          action={
            onBrowseLibrary && (
              <Button variant="secondary" size="sm" onClick={onBrowseLibrary}>
                Browse Song Library
              </Button>
            )
          }
        />
      ) : (
        <>
          <div className="mb-2 flex items-center justify-between text-[11px] text-slate-500">
            <span>Tracks</span>
            <span className="hidden sm:inline">
              Drag rows or use arrows to reorder
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {playlistSongs.map((song, idx) => (
              <SongRow
                key={song.id}
                song={song}
                index={idx}
                isCurrent={currentSongId === song.id}
                isPlaying={isPlaying}
                onPlay={(selected) =>
                  onPlaySong(selected, playlistSongs, playlist.name)
                }
                onMoveUp={() => onMoveSong(playlist.id, idx, idx - 1)}
                onMoveDown={() => onMoveSong(playlist.id, idx, idx + 1)}
                canMoveUp={idx > 0}
                canMoveDown={idx < playlistSongs.length - 1}
                onRemove={() => onRemoveSong(playlist.id, song.id)}
                draggable={playlistSongs.length > 1}
                isDragOver={dragOverIndex === idx && draggedIndex !== idx}
                onDragStart={handleDragStart(idx)}
                onDragOver={handleDragOver(idx)}
                onDrop={handleDrop(idx)}
                onDragEnd={handleDragEnd}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
