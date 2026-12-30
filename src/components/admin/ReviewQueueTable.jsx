import { useMemo } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { formatDate } from '../../lib/formatDate';
import SermonArtwork from '../public/SermonArtwork';
import TableSkeleton from './TableSkeleton';
import TagSelector from './TagSelector';

function Row({
  sermon,
  pillars,
  pillarIds,
  isSelected,
  isSaving,
  onToggle,
  onUpdatePillarIds,
  onReview,
  onDelete,
}) {
  const byline = [sermon.preacher, sermon.church].filter(Boolean).join(', ');
  return (
    <VStack as="li" className={`border-t border-line ${isSelected ? 'bg-page-muted' : ''}`}>
      <Grid className="grid-cols-[1.5rem_minmax(0,1fr)] items-start gap-x-4 gap-y-4 py-5 pr-2 lg:grid-cols-[1.5rem_8rem_minmax(0,1fr)_17rem_auto] lg:gap-x-6">
        <CheckboxInput
          label={`Select ${sermon.title}`}
          isLabelHidden
          value={isSelected}
          onChange={onToggle}
          isDisabled={isSaving}
          className="mt-1"
        />
        <VStack className="hidden lg:flex">
          <SermonArtwork sermon={sermon} isMounted />
        </VStack>
        <VStack gap={1} className="min-w-0">
          <Heading level={2} className="font-display text-[1.25rem] leading-snug [overflow-wrap:anywhere]">
            <Link
              href={`/admin/sermons/${sermon.id}`}
              type="inherit"
              color="inherit"
              className="text-ink underline decoration-line-strong underline-offset-4 hover:text-highlight"
            >
              {sermon.title}
            </Link>
          </Heading>
          <Text color="secondary">{byline || 'No preacher or church'}</Text>
          <Text color="secondary">Imported {formatDate(sermon.created_at)}</Text>
          {sermon.description?.trim() && (
            <Text display="block" color="secondary" className="mt-1 line-clamp-2 max-w-[70ch]">
              {sermon.description.trim()}
            </Text>
          )}
        </VStack>
        <VStack className="col-start-2 lg:col-start-auto">
          <TagSelector
            label={`Themes for ${sermon.title}`}
            isLabelHidden
            pillars={pillars}
            selected={pillarIds}
            onChange={onUpdatePillarIds}
            isDisabled={isSaving}
          />
        </VStack>
        <HStack gap={2} className="col-start-2 lg:col-start-auto">
          <Button
            label="Approve"
            icon={<Check size={16} aria-hidden="true" />}
            isDisabled={isSaving}
            onClick={() => onReview('approved')}
          />
          <Button
            variant="ghost"
            label="Reject"
            icon={<X size={16} aria-hidden="true" />}
            isDisabled={isSaving}
            onClick={() => onReview('rejected')}
          />
          <Button
            variant="ghost"
            isIconOnly
            label={`Delete ${sermon.title}`}
            icon={<Trash2 size={16} aria-hidden="true" />}
            isDisabled={isSaving}
            onClick={onDelete}
          />
        </HStack>
      </Grid>
    </VStack>
  );
}

export default function ReviewQueueTable({
  sermons,
  pillars,
  loading,
  selectedSermonIds,
  draftPillarIdsBySermonId,
  savingBySermonId,
  bulkSaving,
  onToggleSermonSelection,
  onToggleAllSermonSelection,
  onUpdateDraftPillarIds,
  onReviewOne,
  onReviewBulk,
  onDeleteBulk,
  onDeleteOne,
  emptyState,
}) {
  const selectedSet = useMemo(() => new Set(selectedSermonIds), [selectedSermonIds]);

  function getRowPillarIds(sermon) {
    const draft = draftPillarIdsBySermonId[sermon.id];
    if (Array.isArray(draft)) return draft;
    return sermon.sermon_pillars?.map((sp) => sp.pillar_id).filter(Boolean) ?? [];
  }

  if (loading) return <TableSkeleton rows={6} height={112} />;
  if (!sermons?.length) return <EmptyState headingLevel={2} {...emptyState} />;

  const count = selectedSermonIds.length;
  const selectedOnPage = sermons.filter((sermon) => selectedSet.has(sermon.id)).length;
  const allSelected = selectedOnPage === sermons.length;

  return (
    <VStack>
      <HStack
        align="center"
        wrap="wrap"
        className="sticky top-0 z-20 min-h-14 gap-x-6 gap-y-2 border-t border-ink bg-page py-2"
      >
        <CheckboxInput
          label="Select this page"
          value={allSelected ? true : selectedOnPage > 0 ? 'indeterminate' : false}
          onChange={() => onToggleAllSermonSelection(!allSelected)}
          isDisabled={bulkSaving}
        />
        {count > 0 && (
          <>
            <Text hasTabularNumbers>{count} selected</Text>
            <HStack gap={2} wrap="wrap">
              <Button
                variant="primary"
                label="Approve selected"
                isDisabled={bulkSaving}
                onClick={() => onReviewBulk('approved')}
              />
              <Button label="Reject selected" isDisabled={bulkSaving} onClick={() => onReviewBulk('rejected')} />
              <Button variant="ghost" label="Delete selected" isDisabled={bulkSaving} onClick={onDeleteBulk} />
            </HStack>
          </>
        )}
      </HStack>
      <VStack as="ul" className="m-0 list-none border-b border-line p-0">
        {sermons.map((sermon) => (
          <Row
            key={sermon.id}
            sermon={sermon}
            pillars={pillars}
            pillarIds={getRowPillarIds(sermon)}
            isSelected={selectedSet.has(sermon.id)}
            isSaving={bulkSaving || Boolean(savingBySermonId[sermon.id])}
            onToggle={() => onToggleSermonSelection(sermon.id)}
            onUpdatePillarIds={(next) => onUpdateDraftPillarIds(sermon.id, next)}
            onReview={(status) => onReviewOne(sermon.id, status)}
            onDelete={() => onDeleteOne(sermon.id)}
          />
        ))}
      </VStack>
    </VStack>
  );
}
