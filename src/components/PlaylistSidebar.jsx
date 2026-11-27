import { FolderPlus, ListMusic, Plus } from 'lucide-react';
import { formatPlaylistSummary } from '../utils/formatters';
import { PlaylistCard } from './PlaylistCard';
import { Button } from './ui/Button';
import { StateDisplay } from './ui/StateDisplay';

/**
 * Sidebar / list panel for browsing, creating, renaming, and deleting playlists.
 */
export function PlaylistSidebar({
  playlists,
  songsById,
  activePlaylistId,
  onSelectPlaylist,
  onOpenCreate,
  onOpenRename,
  onOpenDelete,
}) {
  return (
    <section
      aria-label="Playlists"
      className="flex flex-col rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="truncate text-base font-semibold text-slate-100">
            Playlists
          </h2>
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-800 px-1.5 text-xs font-medium tabular-nums text-slate-400">
            {playlists.length}
          </span>
        </div>
        <Button
          variant="primary"
          size="xs"
          onClick={onOpenCreate}
          aria-label="Create new playlist"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New</span>
        </Button>
      </div>

      {playlists.length === 0 ? (
        <StateDisplay
          compact
          icon={<FolderPlus className="h-5 w-5" />}
          title="No playlists yet"
          description="Create your first playlist to start organizing tracks."
          action={
            <Button variant="primary" size="sm" onClick={onOpenCreate}>
              <Plus className="h-4 w-4" />
              Create Playlist
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-2">
          {playlists.map((playlist) => {
            const playlistSongs = playlist.songIds
              .map((id) => songsById.get(id))
              .filter(Boolean);

            return (
              <PlaylistCard
                key={playlist.id}
                playlist={playlist}
                summaryText={formatPlaylistSummary(playlistSongs)}
                isActive={playlist.id === activePlaylistId}
                onSelect={onSelectPlaylist}
                onRename={onOpenRename}
                onDelete={onOpenDelete}
              />
            );
          })}
        </div>
      )}

      {playlists.length > 0 && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-950/50 px-3 py-2 text-[11px] text-slate-500">
          <ListMusic className="h-3.5 w-3.5 shrink-0 text-indigo-400/70" />
          <span>Changes save automatically to your browser.</span>
        </div>
      )}
    </section>
  );
}
