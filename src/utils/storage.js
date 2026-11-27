const PLAYLISTS_STORAGE_KEY = 'pulsedeck_playlists_v1';
const ACTIVE_PLAYLIST_STORAGE_KEY = 'pulsedeck_active_playlist_v1';

const DEFAULT_PLAYLISTS = [
  {
    id: 'playlist-favorites',
    name: 'Favorites',
    songIds: [],
    createdAt: 1700000000000,
  },
];

export function loadPlaylists() {
  try {
    const raw = window.localStorage.getItem(PLAYLISTS_STORAGE_KEY);
    if (raw === null) {
      return DEFAULT_PLAYLISTS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return DEFAULT_PLAYLISTS;
    }
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        Array.isArray(item.songIds)
    );
  } catch {
    return DEFAULT_PLAYLISTS;
  }
}

export function savePlaylists(playlists) {
  try {
    window.localStorage.setItem(PLAYLISTS_STORAGE_KEY, JSON.stringify(playlists));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadActivePlaylistId(playlists) {
  try {
    const storedId = window.localStorage.getItem(ACTIVE_PLAYLIST_STORAGE_KEY);
    if (storedId && playlists.some((p) => p.id === storedId)) {
      return storedId;
    }
  } catch {
    // Ignore storage read errors
  }
  return playlists[0]?.id ?? null;
}

export function saveActivePlaylistId(playlistId) {
  try {
    if (playlistId) {
      window.localStorage.setItem(ACTIVE_PLAYLIST_STORAGE_KEY, playlistId);
    } else {
      window.localStorage.removeItem(ACTIVE_PLAYLIST_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}
