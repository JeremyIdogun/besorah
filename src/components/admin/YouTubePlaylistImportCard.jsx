import { useCallback, useEffect, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { pixel, proportional, Table } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import {
  deleteYouTubePlaylist,
  getYouTubePlaylists,
  importYouTubePlaylist,
  syncYouTubePlaylist,
} from '../../lib/queries';
import { useConfirm } from '../../hooks/useConfirm';
import { formatDateTime } from '../../lib/formatDate';
import AdminNotice from './AdminNotice';
import AdminSection from './AdminSection';
import TableSkeleton from './TableSkeleton';

export default function YouTubePlaylistImportCard({ onImported }) {
  const [input, setInput] = useState('');
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [syncingPlaylistId, setSyncingPlaylistId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [confirm, confirmDialog] = useConfirm();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getYouTubePlaylists();
      setPlaylists(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleImport(e) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!input.trim()) return;

    setSubmitting(true);
    try {
      const result = await importYouTubePlaylist(input.trim());
      const details = `${result.newEpisodes} new, ${result.skippedExistingEpisodes ?? 0} skipped existing, ${result.skippedEpisodes} skipped, ${result.failedEpisodes ?? 0} failed.`;
      setSuccess(
        `Imported "${result.playlist?.title}". ${details} Review queue contains newly imported unreviewed sermons.`,
      );
      setInput('');
      await load();
      onImported?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSync(playlistId) {
    setError(null);
    setSuccess(null);
    setSyncingPlaylistId(playlistId);
    try {
      const result = await syncYouTubePlaylist(playlistId);
      const details = `${result.newEpisodes} new, ${result.skippedExistingEpisodes ?? 0} skipped existing, ${result.skippedEpisodes} skipped, ${result.failedEpisodes ?? 0} failed.`;
      setSuccess(
        `Synced "${result.playlist?.title}". ${details}`,
      );
      await load();
      onImported?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSyncingPlaylistId(null);
    }
  }

  async function handleDelete(playlist) {
    const confirmed = await confirm({
      title: 'Remove this playlist?',
      description: `“${playlist.title}” will stop syncing. Sermons already imported from it stay.`,
      actionLabel: 'Remove',
    });
    if (!confirmed) return;
    setDeletingId(playlist.id);
    setError(null);
    setSuccess(null);
    try {
      await deleteYouTubePlaylist(playlist.id);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  const columns = [
    {
      key: 'title',
      header: 'Playlist',
      width: proportional(1, { minWidth: 220 }),
      renderCell: (playlist) => (
        <VStack>
          <Text weight="semibold">{playlist.title}</Text>
          <Text color="secondary">{playlist.channel_title || 'Unknown channel'}</Text>
        </VStack>
      ),
    },
    {
      key: 'last_synced_at',
      header: 'Last synced',
      width: pixel(190),
      renderCell: (playlist) => formatDateTime(playlist.last_synced_at, 'Never'),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: pixel(200),
      align: 'end',
      renderCell: (playlist) => (
        <HStack justify="end" gap={1}>
          <Button
            label="Sync"
            aria-label={`Sync ${playlist.title}`}
            isLoading={syncingPlaylistId === playlist.youtube_playlist_id}
            onClick={() => handleSync(playlist.youtube_playlist_id)}
          />
          <Button
            variant="ghost"
            label="Remove"
            aria-label={`Remove ${playlist.title}`}
            isLoading={deletingId === playlist.id}
            onClick={() => handleDelete(playlist)}
          />
        </HStack>
      ),
    },
  ];

  return (
    <AdminSection
      title="YouTube playlists"
      description="Import from a playlist, including unlisted ones."
    >
      <HStack as="form" align="end" gap={2} onSubmit={handleImport}>
        <TextInput
          label="Playlist link or ID"
          width="100%"
          value={input}
          onChange={setInput}
          placeholder="https://www.youtube.com/playlist?list=…"
          isDisabled={submitting}
        />
        <Button
          type="submit"
          label="Import playlist"
          isDisabled={!input.trim()}
          isLoading={submitting}
          className="shrink-0"
        />
      </HStack>
      <AdminNotice error={error} notice={success} />
      {loading ? (
        <TableSkeleton rows={2} height={60} />
      ) : playlists.length === 0 ? (
        <Text color="secondary">No playlists yet.</Text>
      ) : (
        <Table data={playlists} columns={columns} idKey="id" />
      )}
      {confirmDialog}
    </AdminSection>
  );
}
