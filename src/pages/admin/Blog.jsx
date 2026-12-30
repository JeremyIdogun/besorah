import { useEffect, useMemo, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { HStack } from '@astryxdesign/core/HStack';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { pixel, proportional, Table } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import {
  createAdminPost,
  deleteAdminPost,
  getAdminPillars,
  getAdminPosts,
  publishAdminPost,
  unpublishAdminPost,
  updateAdminPost,
} from '../../lib/queries';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminNotice from '../../components/admin/AdminNotice';
import PostForm from '../../components/admin/PostForm';
import StatusText from '../../components/admin/StatusText';
import TableSkeleton from '../../components/admin/TableSkeleton';
import { useConfirm } from '../../hooks/useConfirm';
import { formatDate } from '../../lib/formatDate';

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [pillars, setPillars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [confirm, confirmDialog] = useConfirm();

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [postsData, pillarsData] = await Promise.all([getAdminPosts(), getAdminPillars()]);
      setPosts(postsData);
      setPillars(pillarsData.sort((a, b) => a.name.localeCompare(b.name)));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function openCreateForm() {
    setEditingPost(null);
    setError(null);
    setNotice(null);
    setShowForm(true);
  }

  function openEditForm(post) {
    setEditingPost(post);
    setError(null);
    setNotice(null);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingPost(null);
  }

  async function handleSubmit(payload) {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      if (editingPost) {
        const updated = await updateAdminPost({ id: editingPost.id, ...payload });
        setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        setNotice(`Post “${updated.title}” updated.`);
      } else {
        const created = await createAdminPost(payload);
        setPosts((prev) => [created, ...prev]);
        setNotice(`Post “${created.title}” created as a draft.`);
      }
      closeForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(post) {
    setBusyId(post.id);
    setError(null);
    setNotice(null);
    try {
      const updated = post.status === 'published'
        ? await unpublishAdminPost(post.id)
        : await publishAdminPost(post.id);
      setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setNotice(`Post “${updated.title}” ${updated.status === 'published' ? 'published' : 'unpublished'}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(post) {
    const confirmed = await confirm({
      title: 'Delete this post?',
      description: `“${post.title}” will be removed permanently. This cannot be undone.`,
      actionLabel: 'Delete',
    });
    if (!confirmed) return;

    setBusyId(post.id);
    setError(null);
    setNotice(null);
    try {
      await deleteAdminPost(post.id);
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
      if (editingPost?.id === post.id) closeForm();
      setNotice('Post deleted.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const filtered = useMemo(() => {
    return posts.filter((post) => {
      if (statusFilter !== 'all' && post.status !== statusFilter) return false;
      if (typeFilter !== 'all' && post.content_type !== typeFilter) return false;
      return true;
    });
  }, [posts, statusFilter, typeFilter]);

  if (showForm) {
    return (
      <>
        <AdminHeader title={editingPost ? 'Edit post' : 'New post'} />
        <PostForm
          post={editingPost}
          pillars={pillars}
          saving={saving}
          error={error}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      </>
    );
  }

  const isFiltered = statusFilter !== 'all' || typeFilter !== 'all';
  const columns = [
    {
      key: 'title',
      header: 'Title',
      width: proportional(1, { minWidth: 240 }),
      renderCell: (post) => <Text weight="semibold">{post.title}</Text>,
    },
    {
      key: 'content_type',
      header: 'Type',
      width: pixel(100),
      renderCell: (post) => (post.content_type === 'clip' ? 'Clip' : 'Article'),
    },
    { key: 'status', header: 'Status', width: pixel(130), renderCell: (post) => <StatusText status={post.status} /> },
    { key: 'updated_at', header: 'Updated', width: pixel(130), renderCell: (post) => formatDate(post.updated_at) },
    {
      key: 'actions',
      header: 'Actions',
      width: pixel(260),
      align: 'end',
      renderCell: (post) => {
        const isBusy = busyId === post.id;
        return (
          <HStack justify="end" gap={1}>
            <Button size="sm" label="Edit" aria-label={`Edit ${post.title}`} onClick={() => openEditForm(post)} />
            <Button
              size="sm"
              label={post.status === 'published' ? 'Unpublish' : 'Publish'}
              aria-label={`${post.status === 'published' ? 'Unpublish' : 'Publish'} ${post.title}`}
              isDisabled={isBusy}
              onClick={() => handleTogglePublish(post)}
            />
            <Button
              size="sm"
              variant="ghost"
              label="Delete"
              aria-label={`Delete ${post.title}`}
              isDisabled={isBusy}
              onClick={() => handleDelete(post)}
            />
          </HStack>
        );
      },
    },
  ];

  return (
    <>
      <AdminHeader title="Blog" description="Articles and clips. New posts start as drafts.">
        <Button variant="primary" label="New post" onClick={openCreateForm} />
      </AdminHeader>
      <AdminNotice error={error} notice={notice} />

      <HStack wrap="wrap" className="gap-x-6 gap-y-3">
        <SegmentedControl label="Status" value={statusFilter} onChange={setStatusFilter}>
          <SegmentedControlItem value="all" label="All" />
          <SegmentedControlItem value="draft" label="Drafts" />
          <SegmentedControlItem value="published" label="Published" />
        </SegmentedControl>
        <SegmentedControl label="Type" value={typeFilter} onChange={setTypeFilter}>
          <SegmentedControlItem value="all" label="All types" />
          <SegmentedControlItem value="article" label="Articles" />
          <SegmentedControlItem value="clip" label="Clips" />
        </SegmentedControl>
      </HStack>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : (
        <Table
          data={filtered}
          columns={columns}
          idKey="id"
          hasHover
          emptyState={isFiltered ? (
            <EmptyState
              title="No posts match these filters"
              actions={(
                <Button
                  label="Clear filters"
                  onClick={() => {
                    setStatusFilter('all');
                    setTypeFilter('all');
                  }}
                />
              )}
            />
          ) : (
            <EmptyState
              title="No posts yet"
              description="Write an article or share a clip from YouTube or Instagram."
              actions={<Button label="New post" onClick={openCreateForm} />}
            />
          )}
        />
      )}
      {confirmDialog}
    </>
  );
}
