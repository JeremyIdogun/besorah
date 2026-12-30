import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { Banner } from '@astryxdesign/core/Banner';
import { BreadcrumbItem, Breadcrumbs } from '@astryxdesign/core/Breadcrumbs';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { getPublishedPosts } from '../../lib/queries';
import PageBody from '../../components/public/PageBody';
import PageCover from '../../components/public/PageCover';
import PostRows from '../../components/public/PostRows';
import ResultPages from '../../components/public/ResultPages';
import { useMeta } from '../../hooks/useMeta';
import { scrollToTop } from '../../lib/scrollToTop';

const PAGE_SIZE = 12;

export default function Blog() {
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const parsedPage = parseInt(searchParams.get('page') || '1', 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const pillarSlug = searchParams.get('pillar') || null;

  // Results are keyed by the request they answer, so loading is derived rather
  // than set inside the effect, and stale responses are ignored.
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `${pillarSlug ?? ''}|${page}|${retryCount}`;
  const [result, setResult] = useState({ key: null, posts: [], total: 0, error: null });
  const loading = result.key !== requestKey;
  const posts = loading ? [] : result.posts;
  const total = loading ? 0 : result.total;
  const error = loading ? null : result.error;
  const pillarName = pillarSlug ? posts[0]?.pillars?.name : undefined;

  useMeta({
    title: pillarName ? `Blog · ${pillarName}` : 'Blog',
    description: 'Original written teaching and devotional articles, plus short clips from Besorah.',
    url: `${window.location.origin}${pathname}`,
  });

  useEffect(() => {
    let cancelled = false;
    getPublishedPosts({ page, pageSize: PAGE_SIZE, pillarSlug })
      .then(({ posts: results, total: count }) => {
        if (!cancelled) setResult({ key: requestKey, posts: results, total: count, error: null });
      })
      .catch(() => {
        if (!cancelled) {
          setResult({ key: requestKey, posts: [], total: 0, error: 'Some content could not load. Please try again.' });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [page, pillarSlug, requestKey]);

  function goToPage(p) {
    const next = { page: String(p) };
    if (pillarSlug) next.pillar = pillarSlug;
    setSearchParams(next);
    scrollToTop();
  }

  return (
    <VStack className="bg-page">
      <PageCover>
        {pillarSlug && (
          <Breadcrumbs>
            <BreadcrumbItem href="/blog">All posts</BreadcrumbItem>
            {pillarName && <BreadcrumbItem isCurrent>{pillarName}</BreadcrumbItem>}
          </Breadcrumbs>
        )}
        <VStack className="gap-4">
          <Heading level={1} className="font-display text-hero">
            {pillarName ? `Blog: ${pillarName}` : 'Blog'}
          </Heading>
          <Text display="block" color="secondary" className="max-w-[45ch] text-xl leading-normal">
            Written teaching, devotional articles and short clips, for reading and reflecting between sermons.
          </Text>
        </VStack>
      </PageCover>

      <PageBody>
        {error && (
          <Banner
            status="error"
            title={error}
            endContent={<Button label="Retry" onClick={() => setRetryCount((n) => n + 1)} />}
          />
        )}
        {!loading && !error && posts.length === 0 && (
          <Text className="font-display text-entry text-ink">No posts yet. Check back soon.</Text>
        )}
        {(loading || posts.length > 0) && <PostRows posts={posts} loading={loading} />}
        {!loading && <ResultPages page={page} total={total} pageSize={PAGE_SIZE} onChange={goToPage} />}
      </PageBody>
    </VStack>
  );
}
