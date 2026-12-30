import { useEffect, useState } from 'react';
import { useParams, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { BreadcrumbItem, Breadcrumbs } from '@astryxdesign/core/Breadcrumbs';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { getPillarBySlug, getSermonsByPillar } from '../../lib/queries';
import PageBody from '../../components/public/PageBody';
import PageCover from '../../components/public/PageCover';
import PageMessage from '../../components/public/PageMessage';
import ResultPages from '../../components/public/ResultPages';
import SermonRows from '../../components/public/SermonRows';
import { scrollToTop } from '../../lib/scrollToTop';
import { useMeta } from '../../hooks/useMeta';

const PAGE_SIZE = 24;

export default function Pillar() {
  const { slug } = useParams();
  const { pathname, search } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawPage = Number.parseInt(searchParams.get('page') || '1', 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  // Results are tagged with the slug/page they answer. Loading is derived from
  // that, and the previous page's data stays visible for the same pillar
  // while the next page loads.
  const requestKey = `${slug}|${page}`;
  const [result, setResult] = useState({ key: null, slug: null, pillar: null, sermons: [], total: 0, error: null });
  const loading = result.key !== requestKey;
  const samePillar = result.slug === slug;
  const pillar = samePillar ? result.pillar : null;
  const sermons = samePillar ? result.sermons : [];
  const total = samePillar ? result.total : 0;
  const error = loading ? null : result.error;
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    function onScroll() {
      setShowTop(window.scrollY > 600);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useMeta({
    title: pillar?.name,
    description: pillar?.description
      ? `${pillar.description} Browse ${total} sermon${total === 1 ? '' : 's'} on ${pillar.name}.`
      : undefined,
    url: `${window.location.origin}${pathname}${search}`,
  });

  useEffect(() => {
    let cancelled = false;
    getPillarBySlug(slug)
      .then(async (p) => {
        const { sermons: results, total: count } = await getSermonsByPillar(p.id, {
          page,
          pageSize: PAGE_SIZE,
        });
        if (cancelled) return;
        const lastPage = Math.max(1, Math.ceil((count || 0) / PAGE_SIZE));
        if (page > lastPage) {
          // Changing the URL changes requestKey, which triggers the next load.
          setSearchParams(lastPage === 1 ? {} : { page: String(lastPage) }, { replace: true });
          return;
        }

        setResult({ key: requestKey, slug, pillar: p, sermons: results, total: count, error: null });
      })
      .catch((err) => {
        if (!cancelled) {
          setResult({ key: requestKey, slug, pillar: null, sermons: [], total: 0, error: err.message });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [slug, page, requestKey, setSearchParams]);

  function goToPage(nextPage) {
    setSearchParams(nextPage === 1 ? {} : { page: String(nextPage) });
    scrollToTop();
  }

  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  if (error) return <PageMessage title="Theme not found" />;

  return (
    <VStack className="bg-page">
      <PageCover>
        <Breadcrumbs>
          <BreadcrumbItem href="/">Home</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{pillar?.name ?? 'Theme'}</BreadcrumbItem>
        </Breadcrumbs>
        {pillar ? (
          <HStack wrap="wrap" align="end" justify="between" className="gap-x-16 gap-y-6">
            <VStack className="gap-4">
              <Heading level={1} className="font-display text-hero">{pillar.name}</Heading>
              {pillar.description && (
                <Text display="block" color="secondary" className="max-w-[45ch] text-xl leading-normal">
                  {pillar.description}
                </Text>
              )}
            </VStack>
            <Text className="font-display text-entry text-gold">
              {total} {total === 1 ? 'sermon' : 'sermons'}
            </Text>
          </HStack>
        ) : (
          <Skeleton width={320} height={120} radius={1} />
        )}
      </PageCover>

      <PageBody>
        {!loading && total === 0 && <Text color="secondary">No sermons in this theme yet.</Text>}
        {!loading && total > PAGE_SIZE && (
          <Text color="secondary">Showing {from} to {to} of {total}</Text>
        )}
        {(loading || sermons.length > 0) && <SermonRows sermons={sermons} loading={loading} />}
        {!loading && <ResultPages page={page} total={total} pageSize={PAGE_SIZE} onChange={goToPage} />}
      </PageBody>

      {showTop && (
        <Button
          variant="primary"
          size="lg"
          isIconOnly
          label="Back to top"
          icon={<ArrowUp size={20} aria-hidden="true" />}
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 border border-line-strong"
        />
      )}
    </VStack>
  );
}
