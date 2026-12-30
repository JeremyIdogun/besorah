import { useEffect, useState, useCallback, useMemo } from 'react';
import {
  deleteAdminSermon,
  getAdminPillars,
  getPendingReviewSermons,
  saveAdminSermonReview,
  saveAdminSermonReviewsBulk,
} from '../../lib/queries';
import ReviewQueueTable from '../../components/admin/ReviewQueueTable';
import { Button } from '@astryxdesign/core/Button';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminNotice from '../../components/admin/AdminNotice';
import ResultPages from '../../components/public/ResultPages';
import { useConfirm } from '../../hooks/useConfirm';
import { scrollToTop } from '../../lib/scrollToTop';

const PAGE_SIZE = 25;

export default function ReviewQueue() {
  const [sermons, setSermons] = useState([]);
  const [pillars, setPillars] = useState([]);
  const [draftPillarIdsBySermonId, setDraftPillarIdsBySermonId] = useState({});
  const [selectedSermonIds, setSelectedSermonIds] = useState([]);
  const [savingBySermonId, setSavingBySermonId] = useState({});
  const [bulkSaving, setBulkSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [confirm, confirmDialog] = useConfirm();

  const filteredSermons = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sermons;

    return sermons.filter((sermon) => (
      [
        sermon.title,
        sermon.source_title,
        sermon.preacher,
        sermon.church,
        sermon.description,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(q))
    ));
  }, [sermons, query]);

  const totalPages = Math.max(1, Math.ceil(filteredSermons.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageSermons = useMemo(() => {
    const from = (currentPage - 1) * PAGE_SIZE;
    return filteredSermons.slice(from, from + PAGE_SIZE);
  }, [filteredSermons, currentPage]);

  const getDraftPillarIds = useCallback((sermon) => {
    const draft = draftPillarIdsBySermonId[sermon.id];
    if (Array.isArray(draft)) return draft;
    return sermon.sermon_pillars?.map((sp) => sp.pillar_id).filter(Boolean) ?? [];
  }, [draftPillarIdsBySermonId]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [pending, allPillars] = await Promise.all([
        getPendingReviewSermons(),
        getAdminPillars(),
      ]);

      setSermons(pending);
      setPillars(allPillars);
      setSelectedSermonIds([]);

      const initialDraft = {};
      pending.forEach((sermon) => {
        initialDraft[sermon.id] = sermon.sermon_pillars?.map((sp) => sp.pillar_id).filter(Boolean) ?? [];
      });
      setDraftPillarIdsBySermonId(initialDraft);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function updateDraftPillarIds(sermonId, pillarIds) {
    setDraftPillarIdsBySermonId((prev) => ({
      ...prev,
      [sermonId]: pillarIds,
    }));
  }

  function toggleSermonSelection(sermonId) {
    setSelectedSermonIds((prev) => {
      if (prev.includes(sermonId)) {
        return prev.filter((id) => id !== sermonId);
      }
      return [...prev, sermonId];
    });
  }

  function toggleAllSermonSelection(selected) {
    if (!selected) {
      setSelectedSermonIds([]);
      return;
    }
    setSelectedSermonIds(pageSermons.map((sermon) => sermon.id));
  }

  async function reviewOne(sermonId, reviewStatus) {
    const sermon = sermons.find((row) => row.id === sermonId);
    if (!sermon) return;

    setError(null);
    setNotice(null);
    setSavingBySermonId((prev) => ({ ...prev, [sermonId]: true }));

    try {
      await saveAdminSermonReview({
        sermonId,
        reviewStatus,
        customTitle: sermon.custom_title ?? '',
        preacher: sermon.preacher ?? '',
        church: sermon.church ?? '',
        description: sermon.description ?? '',
        pillarIds: getDraftPillarIds(sermon),
      });

      setSermons((prev) => prev.filter((row) => row.id !== sermonId));
      setSelectedSermonIds((prev) => prev.filter((id) => id !== sermonId));
      setDraftPillarIdsBySermonId((prev) => {
        const next = { ...prev };
        delete next[sermonId];
        return next;
      });
      setNotice(`Sermon ${reviewStatus === 'approved' ? 'approved' : 'rejected'}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingBySermonId((prev) => {
        const next = { ...prev };
        delete next[sermonId];
        return next;
      });
    }
  }

  async function reviewBulk(reviewStatus) {
    if (!selectedSermonIds.length) return;
    const selectedSermons = sermons.filter((sermon) => selectedSermonIds.includes(sermon.id));
    if (!selectedSermons.length) return;

    setBulkSaving(true);
    setError(null);
    setNotice(null);

    try {
      const payload = selectedSermons.map((sermon) => ({
        sermonId: sermon.id,
        reviewStatus,
        customTitle: sermon.custom_title ?? '',
        preacher: sermon.preacher ?? '',
        church: sermon.church ?? '',
        description: sermon.description ?? '',
        pillarIds: getDraftPillarIds(sermon),
      }));

      const result = await saveAdminSermonReviewsBulk(payload);
      const failedIds = new Set(
        (result.results || [])
          .filter((row) => row.ok === false && row.sermonId)
          .map((row) => row.sermonId),
      );

      const successfulIds = selectedSermons
        .map((sermon) => sermon.id)
        .filter((id) => !failedIds.has(id));

      if (successfulIds.length) {
        setSermons((prev) => prev.filter((sermon) => !successfulIds.includes(sermon.id)));
        setDraftPillarIdsBySermonId((prev) => {
          const next = { ...prev };
          successfulIds.forEach((id) => delete next[id]);
          return next;
        });
      }

      setSelectedSermonIds((prev) => prev.filter((id) => !successfulIds.includes(id)));

      if (result.failed) {
        const firstError = (result.results || []).find((row) => row.ok === false)?.error;
        setError(`Bulk update completed with ${result.failed} failures.${firstError ? ` ${firstError}` : ''}`);
      } else {
        setNotice(
          `${reviewStatus === 'approved' ? 'Approved' : 'Rejected'} ${result.processed} sermon${result.processed === 1 ? '' : 's'}.`,
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBulkSaving(false);
    }
  }

  async function deleteBulk() {
    if (!selectedSermonIds.length) return;
    const selectedSermons = sermons.filter((sermon) => selectedSermonIds.includes(sermon.id));
    if (!selectedSermons.length) return;

    const count = selectedSermons.length;
    const confirmed = await confirm({
      title: `Delete ${count} ${count === 1 ? 'sermon' : 'sermons'}?`,
      description: 'They will be removed from the app permanently. This cannot be undone.',
      actionLabel: 'Delete',
    });
    if (!confirmed) return;

    setBulkSaving(true);
    setError(null);
    setNotice(null);

    try {
      const results = await Promise.all(
        selectedSermons.map(async (sermon) => {
          try {
            await deleteAdminSermon(sermon.id);
            return { sermonId: sermon.id, ok: true };
          } catch (err) {
            const message = err instanceof Error ? err.message : 'Unexpected server error';
            return { sermonId: sermon.id, ok: false, error: message };
          }
        }),
      );

      const failedIds = new Set(
        results
          .filter((row) => !row.ok)
          .map((row) => row.sermonId),
      );

      const successfulIds = selectedSermons
        .map((sermon) => sermon.id)
        .filter((id) => !failedIds.has(id));

      if (successfulIds.length) {
        setSermons((prev) => prev.filter((sermon) => !successfulIds.includes(sermon.id)));
        setDraftPillarIdsBySermonId((prev) => {
          const next = { ...prev };
          successfulIds.forEach((id) => delete next[id]);
          return next;
        });
      }

      setSelectedSermonIds((prev) => prev.filter((id) => !successfulIds.includes(id)));

      const failed = results.length - successfulIds.length;
      if (failed > 0) {
        const firstError = results.find((row) => !row.ok)?.error;
        setError(`Bulk delete completed with ${failed} failures.${firstError ? ` ${firstError}` : ''}`);
      } else {
        setNotice(`Deleted ${successfulIds.length} sermon${successfulIds.length === 1 ? '' : 's'}.`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBulkSaving(false);
    }
  }

  async function deleteOne(sermonId) {
    const sermon = sermons.find((row) => row.id === sermonId);
    if (!sermon) return;

    const confirmed = await confirm({
      title: 'Delete this sermon?',
      description: `“${sermon.title}” will be removed from the app permanently. This cannot be undone.`,
      actionLabel: 'Delete',
    });
    if (!confirmed) return;

    setSavingBySermonId((prev) => ({ ...prev, [sermonId]: true }));
    setError(null);
    setNotice(null);

    try {
      await deleteAdminSermon(sermonId);
      setSermons((prev) => prev.filter((row) => row.id !== sermonId));
      setSelectedSermonIds((prev) => prev.filter((id) => id !== sermonId));
      setDraftPillarIdsBySermonId((prev) => {
        const next = { ...prev };
        delete next[sermonId];
        return next;
      });
      setNotice('Sermon deleted.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingBySermonId((prev) => {
        const next = { ...prev };
        delete next[sermonId];
        return next;
      });
    }
  }

  function goToPage(nextPage) {
    setPage(nextPage);
    scrollToTop();
  }

  const count = filteredSermons.length;
  const emptyState = query
    ? {
      title: 'No pending sermons match this search',
      actions: <Button label="Clear search" onClick={() => setQuery('')} />,
    }
    : {
      title: 'Nothing is waiting for review',
      description: 'Newly imported sermons appear here before they go on the site.',
      actions: <Button label="Import more sermons" href="/admin/shows" />,
    };

  return (
    <>
      <AdminHeader title="Review queue" description="Check the themes, then approve or reject each imported sermon.">
        {!loading && (
          <Text hasTabularNumbers color="secondary">
            {query ? `${count} ${count === 1 ? 'match' : 'matches'}` : `${sermons.length} pending`}
          </Text>
        )}
      </AdminHeader>

      <AdminNotice error={error} notice={notice} />

      <TextInput
        type="search"
        label="Search pending sermons"
        isLabelHidden
        startIcon="search"
        width="100%"
        value={query}
        onChange={(value) => {
          setQuery(value);
          setPage(1);
        }}
        placeholder="Search by title, preacher, church or description"
      />

      {!(error && !sermons.length) && (
        <ReviewQueueTable
          sermons={pageSermons}
          pillars={pillars}
          loading={loading}
          selectedSermonIds={selectedSermonIds}
          draftPillarIdsBySermonId={draftPillarIdsBySermonId}
          savingBySermonId={savingBySermonId}
          bulkSaving={bulkSaving}
          onToggleSermonSelection={toggleSermonSelection}
          onToggleAllSermonSelection={toggleAllSermonSelection}
          onUpdateDraftPillarIds={updateDraftPillarIds}
          onReviewOne={reviewOne}
          onReviewBulk={reviewBulk}
          onDeleteBulk={deleteBulk}
          onDeleteOne={deleteOne}
          emptyState={emptyState}
        />
      )}

      {!loading && <ResultPages page={currentPage} total={count} pageSize={PAGE_SIZE} onChange={goToPage} />}
      {confirmDialog}
    </>
  );
}
