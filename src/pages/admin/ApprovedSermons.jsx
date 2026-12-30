import { useEffect, useMemo, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { pixel, proportional, Table } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminNotice from '../../components/admin/AdminNotice';
import TableSkeleton from '../../components/admin/TableSkeleton';
import ResultPages from '../../components/public/ResultPages';
import { useConfirm } from '../../hooks/useConfirm';
import { formatDate } from '../../lib/formatDate';
import { scrollToTop } from '../../lib/scrollToTop';
import { deleteAdminSermon, getApprovedSermons } from '../../lib/queries';

const PAGE_SIZE = 50;

export default function ApprovedSermons() {
  const [sermons, setSermons] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [confirm, confirmDialog] = useConfirm();

  useEffect(() => {
    setLoading(true);
    setError(null);
    getApprovedSermons({ page, pageSize: PAGE_SIZE })
      .then(({ sermons: results, total: count }) => {
        setSermons(results);
        setTotal(count);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [page]);

  async function handleDelete(sermon) {
    const confirmed = await confirm({
      title: 'Delete this sermon?',
      description: `“${sermon.title}” will be removed from the app permanently. This cannot be undone.`,
      actionLabel: 'Delete',
    });
    if (!confirmed) return;

    setDeletingId(sermon.id);
    setError(null);
    setNotice(null);
    try {
      await deleteAdminSermon(sermon.id);
      setSermons((prev) => prev.filter((s) => s.id !== sermon.id));
      setTotal((prev) => Math.max(0, prev - 1));
      if (sermons.length === 1 && page > 1) {
        setPage((prev) => Math.max(1, prev - 1));
      }
      setNotice('Sermon deleted.');
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sermons;
    return sermons.filter((sermon) => (
      [sermon.title, sermon.preacher, sermon.church]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(q))
    ));
  }, [sermons, query]);

  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  function goToPage(p) {
    setPage(p);
    setQuery('');
    scrollToTop();
  }

  const columns = [
    {
      key: 'title',
      header: 'Title',
      width: proportional(3, { minWidth: 260 }),
      renderCell: (sermon) => (
        <Link href={`/admin/sermons/${sermon.id}?returnTo=approved`} color="primary" hasUnderline>
          {sermon.title}
        </Link>
      ),
    },
    { key: 'preacher', header: 'Preacher', width: proportional(1.5, { minWidth: 160 }), renderCell: (s) => s.preacher || 'Not set' },
    { key: 'church', header: 'Church', width: proportional(1.5, { minWidth: 160 }), renderCell: (s) => s.church || 'Not set' },
    { key: 'updated_at', header: 'Updated', width: pixel(130), renderCell: (s) => formatDate(s.updated_at || s.created_at) },
    {
      key: 'actions',
      header: 'Actions',
      width: pixel(110),
      align: 'end',
      renderCell: (sermon) => (
        <HStack justify="end">
          <Button
            size="sm"
            variant="ghost"
            label="Delete"
            aria-label={`Delete ${sermon.title}`}
            isLoading={deletingId === sermon.id}
            onClick={() => handleDelete(sermon)}
          />
        </HStack>
      ),
    },
  ];

  return (
    <>
      <AdminHeader title="Approved sermons" description="Everything visitors can see. Open one to edit its title, themes, preacher or church.">
        {!loading && total > 0 && (
          <Text hasTabularNumbers color="secondary">
            {query
              ? `${filtered.length} ${filtered.length === 1 ? 'match' : 'matches'} on this page`
              : `${from} to ${to} of ${total}`}
          </Text>
        )}
      </AdminHeader>

      <AdminNotice error={error} notice={notice} />

      <TextInput
        type="search"
        label="Filter this page"
        isLabelHidden
        startIcon="search"
        width="100%"
        value={query}
        onChange={setQuery}
        placeholder="Filter this page by title, preacher or church"
      />

      {loading ? (
        <TableSkeleton rows={10} />
      ) : (
        <Table
          data={filtered}
          columns={columns}
          idKey="id"
          hasHover
          emptyState={(
            <EmptyState
              title={query ? 'Nothing on this page matches' : 'No approved sermons yet'}
              actions={query
                ? <Button label="Clear filter" onClick={() => setQuery('')} />
                : <Button label="Open review queue" href="/admin/review" />}
            />
          )}
        />
      )}

      {!loading && <ResultPages page={page} total={total} pageSize={PAGE_SIZE} onChange={goToPage} />}
      {confirmDialog}
    </>
  );
}
