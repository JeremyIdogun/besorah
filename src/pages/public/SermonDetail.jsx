import { useEffect, useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { Check, Share2 } from 'lucide-react';
import { BreadcrumbItem, Breadcrumbs } from '@astryxdesign/core/Breadcrumbs';
import { Button } from '@astryxdesign/core/Button';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { getSermonById, getRelatedSermons, logSermonView } from '../../lib/queries';
import PageBody from '../../components/public/PageBody';
import PageCover from '../../components/public/PageCover';
import PageMessage from '../../components/public/PageMessage';
import SermonDescription from '../../components/public/SermonDescription';
import SermonPlayer from '../../components/public/SermonPlayer';
import SermonRows from '../../components/public/SermonRows';
import { useMeta } from '../../hooks/useMeta';
import { formatDate } from '../../lib/formatDate';

const CTA_LABEL = { youtube: 'Watch on YouTube', spotify: 'Listen on Spotify' };

export default function SermonDetail() {
  const { id } = useParams();
  const { pathname } = useLocation();
  // Results are stored with the id/sermon they belong to, so a slow response
  // for a previous sermon can never be shown under the current URL.
  const [sermonState, setSermonState] = useState({ id: null, sermon: null, error: null });
  const [relatedState, setRelatedState] = useState({ sermonId: null, sermons: [] });
  const [copied, setCopied] = useState(false);

  const loading = sermonState.id !== id;
  const sermon = loading ? null : sermonState.sermon;
  const error = loading ? null : sermonState.error;
  const sermonId = sermon?.id ?? null;
  const relatedPillarId = sermon?.sermon_pillars?.[0]?.pillar_id ?? null;
  const relatedLoading = Boolean(relatedPillarId) && relatedState.sermonId !== sermonId;
  const related = relatedState.sermonId === sermonId ? relatedState.sermons : [];

  const firstPillar = sermon?.sermon_pillars?.[0]?.pillars ?? null;
  useMeta({
    title: sermon?.title,
    description: sermon?.description?.slice(0, 160) || undefined,
    image: sermon?.image_url || undefined,
    url: `${window.location.origin}${pathname}`,
  });

  useEffect(() => {
    let cancelled = false;
    getSermonById(id)
      .then((s) => {
        if (!cancelled) setSermonState({ id, sermon: s, error: null });
      })
      .catch((err) => {
        if (!cancelled) setSermonState({ id, sermon: null, error: err.message });
      });

    void logSermonView(id, 'page_view');
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!sermonId || !relatedPillarId) return undefined;
    let cancelled = false;
    getRelatedSermons(sermonId, relatedPillarId, 3)
      .then((results) => {
        if (!cancelled) setRelatedState({ sermonId, sermons: results });
      })
      .catch(() => {
        if (!cancelled) setRelatedState({ sermonId, sermons: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [sermonId, relatedPillarId]);

  if (loading) {
    return (
      <PageCover>
        <Grid className="gap-10 lg:grid-cols-2 lg:gap-16" aria-busy="true" aria-label="Loading sermon">
          <Skeleton height={280} radius={1} />
          <Skeleton height={420} radius={1} index={1} />
        </Grid>
      </PageCover>
    );
  }

  if (error || !sermon) return <PageMessage title="Sermon not found" />;

  const pillars = sermon.sermon_pillars?.map((sp) => sp.pillars).filter(Boolean) ?? [];
  const embedUrl = sermon.embed_url || (sermon.spotify_episode_id
    ? `https://open.spotify.com/embed/episode/${sermon.spotify_episode_id}`
    : null);
  const date = formatDate(sermon.date_preached);

  function share() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <VStack as="article" className="bg-page">
      <PageCover>
        <Breadcrumbs>
          <BreadcrumbItem href="/">Home</BreadcrumbItem>
          {firstPillar && (
            <BreadcrumbItem href={`/pillar/${firstPillar.slug}`}>{firstPillar.name}</BreadcrumbItem>
          )}
        </Breadcrumbs>

        <Grid className="items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <VStack className="gap-8">
            <Heading level={1} textWrap="balance" className="font-display text-section [overflow-wrap:anywhere]">
              {sermon.title}
            </Heading>
            {(sermon.preacher || sermon.church || date) && (
              <VStack gap={1}>
                {sermon.preacher && <Text className="text-xl text-ink">{sermon.preacher}</Text>}
                {sermon.church && <Text color="secondary">{sermon.church}</Text>}
                {date && <Text color="secondary">{date}</Text>}
              </VStack>
            )}
            <HStack wrap="wrap" gap={3}>
              {sermon.external_url && (
                <Button
                  variant="primary"
                  size="lg"
                  label={CTA_LABEL[(sermon.platform || '').toLowerCase()] ?? 'Open source'}
                  href={sermon.external_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => { void logSermonView(sermon.id, 'cta_click'); }}
                />
              )}
              <Button
                size="lg"
                label={copied ? 'Link copied' : 'Share'}
                icon={copied ? <Check size={18} aria-hidden="true" /> : <Share2 size={18} aria-hidden="true" />}
                onClick={share}
              />
            </HStack>
          </VStack>
          <SermonPlayer sermon={sermon} embedUrl={embedUrl} />
        </Grid>
      </PageCover>

      <PageBody>
        <Grid className="gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-16">
          {sermon.description?.trim() && (
            <VStack className="gap-4">
              <Heading level={2} className="font-display text-entry">About this sermon</Heading>
              <SermonDescription key={sermon.id} text={sermon.description} />
            </VStack>
          )}
          {pillars.length > 0 && (
            <VStack className="gap-4">
              <Heading level={2} className="font-display text-entry">Themes</Heading>
              <VStack as="ul" className="m-0 list-none border-b border-line p-0">
                {pillars.map((p) => (
                  <VStack as="li" key={p.id} className="border-t border-line">
                    <Link
                      href={`/pillar/${p.slug}`}
                      color="inherit"
                      display="block"
                      className="block py-3 text-lg text-ink no-underline hover:text-highlight"
                    >
                      {p.name}
                    </Link>
                  </VStack>
                ))}
              </VStack>
            </VStack>
          )}
        </Grid>
      </PageBody>

      {(relatedLoading || related.length > 0) && firstPillar && (
        <VStack className="bg-page-muted">
          <PageBody>
            <HStack wrap="wrap" align="end" justify="between" className="gap-x-8 gap-y-2">
              <Heading level={2} className="font-display text-section">More in {firstPillar.name}</Heading>
              <Link href={`/pillar/${firstPillar.slug}`} hasUnderline>View all</Link>
            </HStack>
            <SermonRows sermons={related} loading={relatedLoading} count={3} />
          </PageBody>
        </VStack>
      )}
    </VStack>
  );
}
