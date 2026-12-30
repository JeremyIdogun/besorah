import { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@astryxdesign/core/Button';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { deleteAdminSermon, getAdminSermonById, saveAdminSermonReview } from '../../lib/queries';
import TagSelector from '../../components/admin/TagSelector';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminNotice from '../../components/admin/AdminNotice';
import TableSkeleton from '../../components/admin/TableSkeleton';
import SermonPlayer from '../../components/public/SermonPlayer';
import { useConfirm } from '../../hooks/useConfirm';

export default function SermonEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [sermon, setSermon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);
  const [confirm, confirmDialog] = useConfirm();

  const [form, setForm] = useState({ customTitle: '', preacher: '', church: '', description: '' });
  const [selectedPillarIds, setSelectedPillarIds] = useState([]);
  const prefersApprovedReturn = searchParams.get('returnTo') === 'approved';
  const isApprovedSermon = sermon?.review_status === 'approved';
  const backPath = (prefersApprovedReturn || isApprovedSermon) ? '/admin/approved' : '/admin/review';
  const backLabel = backPath === '/admin/approved' ? 'approved sermons' : 'review queue';

  useEffect(() => {
    getAdminSermonById(id)
      .then((s) => {
        setSermon(s);
        setForm({
          customTitle: s.custom_title || '',
          preacher: s.preacher || '',
          church: s.church || '',
          description: s.description || '',
        });
        const pillarIds = s.sermon_pillars?.map((sp) => sp.pillar_id) ?? [];
        setSelectedPillarIds(pillarIds);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSave(reviewStatus) {
    setSaving(true);
    setError(null);
    try {
      await saveAdminSermonReview({
        sermonId: id,
        reviewStatus,
        ...form,
        pillarIds: selectedPillarIds,
      });
      setSaved(true);
      setTimeout(() => navigate(backPath), 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    const title = sermon?.title || 'this sermon';
    const confirmed = await confirm({
      title: 'Delete this sermon?',
      description: `“${title}” will be removed from the app permanently. This cannot be undone.`,
      actionLabel: 'Delete',
    });
    if (!confirmed) return;

    setDeleting(true);
    setError(null);
    try {
      await deleteAdminSermon(id);
      navigate(backPath);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <TableSkeleton rows={5} height={72} />;

  if (error && !sermon) {
    return (
      <>
        <AdminHeader title="Sermon unavailable" />
        <AdminNotice error={error} />
        <HStack><Button label={`Back to ${backLabel}`} href={backPath} /></HStack>
      </>
    );
  }

  const isBusy = saving || deleting || saved;
  const embedUrl = sermon.embed_url || (sermon.spotify_episode_id
    ? `https://open.spotify.com/embed/episode/${sermon.spotify_episode_id}`
    : null);
  const setField = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));

  return (
    <>
      <VStack gap={3}>
        <Link href={backPath}>Back to {backLabel}</Link>
        <AdminHeader title={sermon.title} />
      </VStack>

      <Grid className="items-start gap-10 lg:grid-cols-[minmax(0,40rem)_minmax(0,1fr)] lg:gap-16">
        <VStack className="gap-6">
          <TextInput
            label="Display title"
            description={`Visitors see this title. Leave it blank to use the original: ${sermon.source_title || sermon.title}`}
            width="100%"
            value={form.customTitle}
            onChange={setField('customTitle')}
            placeholder={sermon.source_title || ''}
          />
          <Grid className="gap-6 sm:grid-cols-2">
            <TextInput label="Preacher" width="100%" value={form.preacher} onChange={setField('preacher')} />
            <TextInput label="Church" width="100%" value={form.church} onChange={setField('church')} />
          </Grid>
          <TagSelector selected={selectedPillarIds} onChange={setSelectedPillarIds} source="admin" />
          <TextArea label="Description" rows={10} width="100%" value={form.description} onChange={setField('description')} />

          <AdminNotice
            error={error}
            notice={saved ? `Saved. Going back to ${backLabel}…` : null}
          />

          <HStack wrap="wrap" gap={2}>
            {isApprovedSermon ? (
              <Button variant="primary" label="Save changes" isDisabled={isBusy} onClick={() => handleSave('approved')} />
            ) : (
              <>
                <Button variant="primary" label="Approve" isDisabled={isBusy} onClick={() => handleSave('approved')} />
                <Button label="Reject" isDisabled={isBusy} onClick={() => handleSave('rejected')} />
                <Button label="Save and keep pending" isDisabled={isBusy} onClick={() => handleSave('unreviewed')} />
              </>
            )}
            <Button
              variant="ghost"
              label="Delete sermon"
              isLoading={deleting}
              isDisabled={saving || saved}
              onClick={handleDelete}
              className="sm:ml-auto"
            />
          </HStack>
        </VStack>
        <SermonPlayer sermon={sermon} embedUrl={embedUrl} />
      </Grid>
      {confirmDialog}
    </>
  );
}
