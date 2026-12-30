import { useEffect, useState, useCallback } from 'react';
import { getSpotifyShows, deleteSpotifyShow } from '../../lib/queries';
import ShowImportForm from '../../components/admin/ShowImportForm';
import SyncButton from '../../components/admin/SyncButton';
import SpotifyLibraryImportCard from '../../components/admin/SpotifyLibraryImportCard';
import YouTubePlaylistImportCard from '../../components/admin/YouTubePlaylistImportCard';
import { useLocation } from 'react-router-dom';
import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { pixel, proportional, Table } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminNotice from '../../components/admin/AdminNotice';
import AdminSection from '../../components/admin/AdminSection';
import StatusText from '../../components/admin/StatusText';
import TableSkeleton from '../../components/admin/TableSkeleton';
import { useConfirm } from '../../hooks/useConfirm';
import { formatDateTime } from '../../lib/formatDate';

export default function Shows() {
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState(null);
  const [confirm, confirmDialog] = useConfirm();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const spotifyAuth = query.get('spotifyAuth');
  const spotifyAuthReason = query.get('reason');

  async function handleDelete(show) {
    const confirmed = await confirm({
      title: 'Remove this show?',
      description: `“${show.title}” will stop syncing. Sermons already imported from it stay.`,
      actionLabel: 'Remove',
    });
    if (!confirmed) return;
    setDeletingId(show.id);
    setError(null);
    try {
      await deleteSpotifyShow(show.id);
      load();
    } catch (err) {
      setError(err.message || 'Failed to remove show');
    } finally {
      setDeletingId(null);
    }
  }

  const load = useCallback(() => {
    setLoading(true);
    getSpotifyShows()
      .then(setShows)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const columns = [
    {
      key: 'title',
      header: 'Show',
      width: proportional(1, { minWidth: 240 }),
      renderCell: (show) => (
        <HStack align="center" gap={3}>
          {show.image_url && (
            <img src={show.image_url} alt="" width="48" height="48" className="h-12 w-12 shrink-0 object-cover" />
          )}
          <VStack>
            <Text weight="semibold">{show.title}</Text>
            {show.publisher && <Text color="secondary">{show.publisher}</Text>}
          </VStack>
        </HStack>
      ),
    },
    { key: 'status', header: 'Status', width: pixel(110), renderCell: (show) => <StatusText status={show.status} /> },
    {
      key: 'last_synced_at',
      header: 'Last synced',
      width: pixel(190),
      renderCell: (show) => formatDateTime(show.last_synced_at, 'Never'),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: pixel(220),
      align: 'end',
      renderCell: (show) => (
        <HStack justify="end" gap={1}>
          <SyncButton showId={show.spotify_show_id} onSynced={load} />
          <Button
            variant="ghost"
            label="Remove"
            aria-label={`Remove ${show.title}`}
            isLoading={deletingId === show.id}
            onClick={() => handleDelete(show)}
          />
        </HStack>
      ),
    },
  ];

  return (
    <>
      <AdminHeader title="Sources" description="Where sermons are imported from. New ones go to the review queue." />

      <AdminSection title="Spotify shows" description="Add a podcast, then sync it to bring in new episodes.">
        <ShowImportForm onImported={load} />
        <AdminNotice error={error} />
        {loading && shows.length === 0 ? (
          <TableSkeleton rows={3} height={72} />
        ) : shows.length === 0 ? (
          <Text color="secondary">No shows yet.</Text>
        ) : (
          <Table data={shows} columns={columns} idKey="id" />
        )}
      </AdminSection>

      <SpotifyLibraryImportCard authState={spotifyAuth} authReason={spotifyAuthReason} onImported={load} />

      <YouTubePlaylistImportCard onImported={load} />
      {confirmDialog}
    </>
  );
}
