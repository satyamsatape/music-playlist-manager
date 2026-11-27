import { useEffect, useRef, useState } from 'react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Modal } from './ui/Modal';

function PlaylistFormContent({
  mode,
  initialPlaylist,
  existingPlaylists,
  onClose,
  onSubmit,
}) {
  const [name, setName] = useState(() =>
    mode === 'rename' && initialPlaylist ? initialPlaylist.name : ''
  );
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  }, []);

  const validateName = (rawValue) => {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      return 'Playlist name is required.';
    }
    const normalized = trimmed.toLowerCase();
    const isDuplicate = existingPlaylists.some(
      (p) =>
        p.name.trim().toLowerCase() === normalized &&
        (mode !== 'rename' || p.id !== initialPlaylist?.id)
    );
    if (isDuplicate) {
      return 'A playlist with this name already exists.';
    }
    return '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationError = validateName(name);
    if (validationError) {
      setError(validationError);
      return;
    }
    onSubmit(name.trim());
    onClose();
  };

  const isRename = mode === 'rename';

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={isRename ? 'Rename Playlist' : 'Create New Playlist'}
      description={
        isRename
          ? 'Enter a new unique name for this playlist.'
          : 'Give your playlist a unique name to start adding tracks.'
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="playlist-name-form" variant="primary">
            {isRename ? 'Save Name' : 'Create Playlist'}
          </Button>
        </>
      }
    >
      <form id="playlist-name-form" onSubmit={handleSubmit} noValidate>
        <Input
          ref={inputRef}
          label="Playlist Name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError('');
          }}
          onClear={() => {
            setName('');
            setError('');
          }}
          placeholder="e.g. Late Night Synth"
          maxLength={60}
          error={error}
        />
      </form>
    </Modal>
  );
}

/**
 * Reusable Modal for creating or renaming a playlist with required & unique name validation.
 */
export function PlaylistFormModal({
  isOpen,
  mode,
  initialPlaylist,
  existingPlaylists,
  onClose,
  onSubmit,
}) {
  if (!isOpen) return null;

  return (
    <PlaylistFormContent
      key={`${mode}-${initialPlaylist?.id || 'new'}`}
      mode={mode}
      initialPlaylist={initialPlaylist}
      existingPlaylists={existingPlaylists}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}

/**
 * Confirmation modal before deleting a playlist.
 */
export function DeletePlaylistModal({ playlist, onClose, onConfirm }) {
  const songCount = playlist?.songIds?.length || 0;

  return (
    <Modal
      isOpen={Boolean(playlist)}
      onClose={onClose}
      title="Delete Playlist?"
      description={
        playlist
          ? `Are you sure you want to delete "${playlist.name}"? ${
              songCount === 0
                ? 'This empty playlist will be permanently removed.'
                : `This will remove the playlist and its ${songCount} ${
                    songCount === 1 ? 'track' : 'tracks'
                  } from your saved collection.`
            }`
          : ''
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (playlist) {
                onConfirm(playlist.id);
              }
              onClose();
            }}
          >
            Delete Playlist
          </Button>
        </>
      }
    />
  );
}
