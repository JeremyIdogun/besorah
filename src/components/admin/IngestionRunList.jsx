import { pixel, proportional, Table } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { formatDateTime } from '../../lib/formatDate';
import StatusText from './StatusText';
import TableSkeleton from './TableSkeleton';

function sourceName(run, shows) {
  const summary = run.summary_json;
  if (summary?.source === 'saved_episodes') return 'Saved episodes';
  if (summary?.source === 'youtube_playlist') {
    return `YouTube: ${summary.playlistTitle || summary.playlistId || 'Playlist'}`;
  }
  if (!run.spotify_show_id) return 'All shows';
  const show = shows.find((s) => s.spotify_show_id === run.spotify_show_id || s.id === run.spotify_show_id);
  return show?.title ?? `Show ${run.spotify_show_id}`;
}

function countColumn(key, header) {
  return {
    key,
    header,
    width: pixel(96),
    align: 'end',
    renderCell: (run) => <Text hasTabularNumbers>{run.summary_json ? run.summary_json[key] ?? 0 : ''}</Text>,
  };
}

const getColumns = (shows) => [
  { key: 'source', header: 'Source', width: proportional(1, { minWidth: 220 }), renderCell: (run) => sourceName(run, shows) },
  { key: 'started_at', header: 'Started', width: pixel(190), renderCell: (run) => formatDateTime(run.started_at) },
  countColumn('new', 'New'),
  countColumn('skipped_existing', 'Skipped'),
  countColumn('failed', 'Failed'),
  { key: 'status', header: 'Status', width: pixel(140), renderCell: (run) => <StatusText status={run.status} /> },
];

export default function IngestionRunList({ runs, shows = [], loading }) {
  if (loading) return <TableSkeleton rows={4} />;
  if (!runs?.length) return <Text color="secondary">No imports have run yet.</Text>;
  return <Table data={runs} columns={getColumns(shows)} idKey="id" />;
}
