import axios from 'axios';
import { Disc3, Library, ListMusic, Music, Plus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PlayerBar } from './components/PlayerBar';
import { PlaylistDetail } from './components/PlaylistDetail';
import {
  DeletePlaylistModal,
  PlaylistFormModal,
} from './components/PlaylistModals';
import { PlaylistSidebar } from './components/PlaylistSidebar';
import { SongLibrary } from './components/SongLibrary';
import { Button } from './components/ui/Button';
import { audioEngine } from './utils/audioEngine';
import {
  loadActivePlaylistId,
  loadPlaylists,
  saveActivePlaylistId,
  savePlaylists,
} from './utils/storage';

function createPlaylistId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `playlist-${crypto.randomUUID()}`;
  }
  return `playlist-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  // Song library state loaded from public/songs.json via Axios
  const [songs, setSongs] = useState([]);
  const [isLoadingSongs, setIsLoadingSongs] = useState(true);
  const [songsError, setSongsError] = useState('');

  // Persisted playlists state
  const [playlists, setPlaylists] = useState(() => loadPlaylists());
  const [activePlaylistId, setActivePlaylistId] = useState(() =>
    loadActivePlaylistId(loadPlaylists())
  );

  // Responsive navigation tab for mobile (<768px) and tablet (768px-1279px)
  const [activeViewTab, setActiveViewTab] = useState('library');

  // Modals state
  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    mode: 'create',
    playlist: null,
  });
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Now Playing state
  const [currentSongId, setCurrentSongId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [playQueueIds, setPlayQueueIds] = useState([]);
  const [queueLabel, setQueueLabel] = useState('');
  const [volume, setVolume] = useState(0.65);
  const [isMuted, setIsMuted] = useState(false);
  const elapsedRef = useRef(0);

  useEffect(() => {
    elapsedRef.current = elapsedSeconds;
  }, [elapsedSeconds]);

  // Fetch songs from public/songs.json using Axios
  const loadSongsFromApi = useCallback(async () => {
    const response = await axios.get('/songs.json');
    return Array.isArray(response.data) ? response.data : [];
  }, []);

  const retryFetchSongs = useCallback(async () => {
    setIsLoadingSongs(true);
    setSongsError('');
    try {
      const data = await loadSongsFromApi();
      setSongs(data);
    } catch (err) {
      setSongsError(
        err?.message || 'Unable to fetch songs from public/songs.json.'
      );
    } finally {
      setIsLoadingSongs(false);
    }
  }, [loadSongsFromApi]);

  useEffect(() => {
    let cancelled = false;
    loadSongsFromApi()
      .then((data) => {
        if (!cancelled) {
          setSongs(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setSongsError(
            err?.message || 'Unable to fetch songs from public/songs.json.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingSongs(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [loadSongsFromApi]);

  // Persist playlists & active playlist selection to localStorage
  useEffect(() => {
    savePlaylists(playlists);
  }, [playlists]);

  useEffect(() => {
    saveActivePlaylistId(activePlaylistId);
  }, [activePlaylistId]);

  const songsById = useMemo(
    () => new Map(songs.map((song) => [song.id, song])),
    [songs]
  );

  const activePlaylist = useMemo(
    () => playlists.find((p) => p.id === activePlaylistId) || null,
    [playlists, activePlaylistId]
  );

  const activePlaylistSongs = useMemo(() => {
    if (!activePlaylist) return [];
    return activePlaylist.songIds
      .map((id) => songsById.get(id))
      .filter(Boolean);
  }, [activePlaylist, songsById]);

  const currentSong = useMemo(
    () => (currentSongId ? songsById.get(currentSongId) || null : null),
    [currentSongId, songsById]
  );

  const resolvedQueue = useMemo(() => {
    const queue = playQueueIds.map((id) => songsById.get(id)).filter(Boolean);
    return queue.length > 0 ? queue : songs;
  }, [playQueueIds, songsById, songs]);

  const currentQueueIndex = useMemo(
    () =>
      currentSongId
        ? resolvedQueue.findIndex((song) => song.id === currentSongId)
        : -1,
    [resolvedQueue, currentSongId]
  );

  // Playback handlers
  const handlePlaySong = useCallback(
    (song, queueSongs, sourceLabel) => {
      if (!song) return;
      audioEngine.ensureContext();

      if (currentSongId === song.id) {
        setIsPlaying((prev) => !prev);
        return;
      }

      const nextQueueIds =
        Array.isArray(queueSongs) && queueSongs.length > 0
          ? queueSongs.map((item) => item.id)
          : songs.map((item) => item.id);

      setCurrentSongId(song.id);
      setPlayQueueIds(nextQueueIds);
      setQueueLabel(sourceLabel || 'Song Library');
      setElapsedSeconds(0);
      setIsPlaying(true);
    },
    [currentSongId, songs]
  );

  const handleTogglePlay = useCallback(() => {
    if (!currentSong) return;
    audioEngine.ensureContext();
    setIsPlaying((prev) => !prev);
  }, [currentSong]);

  const handleNext = useCallback(() => {
    if (resolvedQueue.length === 0) return;
    audioEngine.ensureContext();
    const nextIndex =
      currentQueueIndex >= 0
        ? (currentQueueIndex + 1) % resolvedQueue.length
        : 0;
    const nextSong = resolvedQueue[nextIndex];
    if (nextSong) {
      setCurrentSongId(nextSong.id);
      setElapsedSeconds(0);
      setIsPlaying(true);
    }
  }, [resolvedQueue, currentQueueIndex]);

  const handlePrevious = useCallback(() => {
    if (resolvedQueue.length === 0) return;
    audioEngine.ensureContext();
    const prevIndex =
      currentQueueIndex >= 0
        ? (currentQueueIndex - 1 + resolvedQueue.length) % resolvedQueue.length
        : 0;
    const prevSong = resolvedQueue[prevIndex];
    if (prevSong) {
      setCurrentSongId(prevSong.id);
      setElapsedSeconds(0);
      setIsPlaying(true);
    }
  }, [resolvedQueue, currentQueueIndex]);

  const handleSeek = useCallback(
    (seconds) => {
      audioEngine.ensureContext();
      setElapsedSeconds(seconds);
      if (isPlaying && currentSong) {
        audioEngine.start(currentSong, seconds);
      }
    },
    [isPlaying, currentSong]
  );

  // Sync Web Audio API playback with active track & play/pause state
  useEffect(() => {
    if (isPlaying && currentSong) {
      audioEngine.start(currentSong, elapsedRef.current);
    } else {
      audioEngine.pause();
    }
    return () => {
      audioEngine.pause();
    };
  }, [isPlaying, currentSong]);

  useEffect(() => {
    audioEngine.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    audioEngine.setMuted(isMuted);
  }, [isMuted]);

  // Simulate elapsed playback progress while playing
  useEffect(() => {
    if (!isPlaying || !currentSong) return undefined;

    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        if (prev + 1 >= currentSong.duration) {
          if (resolvedQueue.length > 1) {
            const nextIndex =
              currentQueueIndex >= 0
                ? (currentQueueIndex + 1) % resolvedQueue.length
                : 0;
            const nextSong = resolvedQueue[nextIndex];
            if (nextSong) {
              setCurrentSongId(nextSong.id);
              return 0;
            }
          }
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isPlaying, currentSong, resolvedQueue, currentQueueIndex]);

  // Playlist CRUD handlers
  const handleOpenCreateModal = () => {
    setFormModalState({ isOpen: true, mode: 'create', playlist: null });
  };

  const handleOpenRenameModal = (playlist) => {
    setFormModalState({ isOpen: true, mode: 'rename', playlist });
  };

  const handleCloseFormModal = () => {
    setFormModalState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleSubmitPlaylistForm = (cleanName) => {
    if (formModalState.mode === 'rename' && formModalState.playlist) {
      const targetId = formModalState.playlist.id;
      const oldName = formModalState.playlist.name;
      setPlaylists((prev) =>
        prev.map((p) => (p.id === targetId ? { ...p, name: cleanName } : p))
      );
      if (queueLabel === oldName) {
        setQueueLabel(cleanName);
      }
      return;
    }

    const newPlaylist = {
      id: createPlaylistId(),
      name: cleanName,
      songIds: [],
      createdAt: Date.now(),
    };
    setPlaylists((prev) => [...prev, newPlaylist]);
    setActivePlaylistId(newPlaylist.id);
    if (activeViewTab === 'playlists') {
      setActiveViewTab('playlist');
    }
  };

  const handleDeletePlaylist = (playlistId) => {
    setPlaylists((prev) => {
      const remaining = prev.filter((p) => p.id !== playlistId);
      if (activePlaylistId === playlistId) {
        setActivePlaylistId(remaining[0]?.id ?? null);
      }
      return remaining;
    });
  };

  const handleSelectPlaylist = (playlistId) => {
    setActivePlaylistId(playlistId);
    if (activeViewTab === 'playlists') {
      setActiveViewTab('playlist');
    }
  };

  // Playlist song operations
  const handleAddSongToPlaylist = (playlistId, songId) => {
    setPlaylists((prev) =>
      prev.map((p) => {
        if (p.id !== playlistId || p.songIds.includes(songId)) {
          return p;
        }
        return { ...p, songIds: [...p.songIds, songId] };
      })
    );
  };

  const handleRemoveSongFromPlaylist = (playlistId, songId) => {
    setPlaylists((prev) =>
      prev.map((p) => {
        if (p.id !== playlistId) return p;
        return { ...p, songIds: p.songIds.filter((id) => id !== songId) };
      })
    );
  };

  const handleReorderSongs = (playlistId, fromIndex, toIndex) => {
    setPlaylists((prev) =>
      prev.map((p) => {
        if (p.id !== playlistId) return p;
        if (
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= p.songIds.length ||
          toIndex >= p.songIds.length ||
          fromIndex === toIndex
        ) {
          return p;
        }
        const updated = [...p.songIds];
        const [moved] = updated.splice(fromIndex, 1);
        updated.splice(toIndex, 0, moved);
        return { ...p, songIds: updated };
      })
    );
  };

  const hasMultipleInQueue = resolvedQueue.length > 1;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24">
      {/* Subtle atmospheric header glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-64 bg-gradient-to-b from-indigo-500/8 via-violet-500/4 to-transparent" />

      {/* Top App Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25">
              <Disc3 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-tight text-white sm:text-lg">
                PulseDeck
              </h1>
              <p className="hidden text-xs text-slate-400 sm:block">
                Music Playlist Manager
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {activePlaylist && (
              <button
                type="button"
                onClick={() => setActiveViewTab('playlist')}
                className="hidden sm:inline-flex xl:hidden items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 hover:border-slate-700"
              >
                <ListMusic className="h-3.5 w-3.5 text-indigo-400" />
                <span className="max-w-[140px] truncate font-medium">
                  {activePlaylist.name}
                </span>
                <span className="rounded-full bg-slate-800 px-1.5 py-0.5 text-[10px] tabular-nums text-slate-400">
                  {activePlaylistSongs.length}
                </span>
              </button>
            )}
            <Button variant="primary" size="sm" onClick={handleOpenCreateModal}>
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New Playlist</span>
              <span className="sm:hidden">New</span>
            </Button>
          </div>
        </div>

        {/* Mobile (<768px) & Tablet (768px-1279px) view switcher */}
        <div className="border-t border-slate-800/70 px-4 py-2 sm:px-6 xl:hidden">
          <div
            role="tablist"
            aria-label="Workspace sections"
            className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-900 p-1 md:grid-cols-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeViewTab === 'library'}
              onClick={() => setActiveViewTab('library')}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                activeViewTab === 'library'
                  ? 'bg-indigo-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Library className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Library</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={
                activeViewTab === 'playlist' || activeViewTab === 'playlists'
              }
              onClick={() => setActiveViewTab('playlist')}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                activeViewTab === 'playlist'
                  ? 'bg-indigo-500 text-white shadow-sm'
                  : 'md:bg-transparent text-slate-400 hover:text-slate-200'
              } ${
                activeViewTab === 'playlists'
                  ? 'md:bg-indigo-500 md:text-white md:shadow-sm'
                  : ''
              }`}
            >
              <Music className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Playlist</span>
              {activePlaylist && (
                <span className="rounded-full bg-black/20 px-1.5 text-[10px] tabular-nums">
                  {activePlaylistSongs.length}
                </span>
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeViewTab === 'playlists'}
              onClick={() => setActiveViewTab('playlists')}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors md:hidden ${
                activeViewTab === 'playlists'
                  ? 'bg-indigo-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ListMusic className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Playlists</span>
              <span className="rounded-full bg-black/20 px-1.5 text-[10px] tabular-nums">
                {playlists.length}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Workspace */}
      <main className="relative z-10 mx-auto max-w-[1400px] px-4 py-5 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[272px_minmax(0,1fr)_minmax(0,1.08fr)]">
          {/* Playlists Sidebar */}
          <div
            className={
              activeViewTab === 'playlists' ? 'block' : 'hidden md:block'
            }
          >
            <PlaylistSidebar
              playlists={playlists}
              songsById={songsById}
              activePlaylistId={activePlaylistId}
              onSelectPlaylist={handleSelectPlaylist}
              onOpenCreate={handleOpenCreateModal}
              onOpenRename={handleOpenRenameModal}
              onOpenDelete={(playlist) => setDeleteTarget(playlist)}
            />
          </div>

          {/* Active Playlist Detail */}
          <div
            className={`${
              activeViewTab === 'playlist' ? 'block' : 'hidden'
            } ${
              activeViewTab !== 'library' ? 'md:block' : 'md:hidden'
            } xl:block`}
          >
            <PlaylistDetail
              playlist={activePlaylist}
              playlistSongs={activePlaylistSongs}
              currentSongId={currentSongId}
              isPlaying={isPlaying}
              onPlaySong={handlePlaySong}
              onMoveSong={handleReorderSongs}
              onReorderSongs={handleReorderSongs}
              onRemoveSong={handleRemoveSongFromPlaylist}
              onRenamePlaylist={handleOpenRenameModal}
              onDeletePlaylist={(playlist) => setDeleteTarget(playlist)}
              onCreatePlaylist={handleOpenCreateModal}
              onBrowseLibrary={() => setActiveViewTab('library')}
            />
          </div>

          {/* Song Library */}
          <div
            className={`${
              activeViewTab === 'library' ? 'block' : 'hidden'
            } ${
              activeViewTab === 'library' ? 'md:block' : 'md:hidden'
            } xl:block`}
          >
            <SongLibrary
              songs={songs}
              isLoading={isLoadingSongs}
              error={songsError}
              onRetry={retryFetchSongs}
              activePlaylist={activePlaylist}
              currentSongId={currentSongId}
              isPlaying={isPlaying}
              onPlaySong={handlePlaySong}
              onAddSong={handleAddSongToPlaylist}
              onCreatePlaylist={handleOpenCreateModal}
            />
          </div>
        </div>
      </main>

      {/* Fixed Bottom Now Playing Bar */}
      <PlayerBar
        currentSong={currentSong}
        isPlaying={isPlaying}
        elapsedSeconds={elapsedSeconds}
        queueLabel={queueLabel}
        hasPrevious={hasMultipleInQueue}
        hasNext={hasMultipleInQueue}
        volume={volume}
        isMuted={isMuted}
        onTogglePlay={handleTogglePlay}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onSeek={handleSeek}
        onVolumeChange={(nextVol) => {
          setVolume(nextVol);
          if (nextVol > 0 && isMuted) {
            setIsMuted(false);
          }
        }}
        onToggleMute={() => setIsMuted((prev) => !prev)}
      />

      {/* Create / Rename Playlist Modal */}
      <PlaylistFormModal
        isOpen={formModalState.isOpen}
        mode={formModalState.mode}
        initialPlaylist={formModalState.playlist}
        existingPlaylists={playlists}
        onClose={handleCloseFormModal}
        onSubmit={handleSubmitPlaylistForm}
      />

      {/* Delete Playlist Confirmation Modal */}
      <DeletePlaylistModal
        playlist={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeletePlaylist}
      />
    </div>
  );
}
