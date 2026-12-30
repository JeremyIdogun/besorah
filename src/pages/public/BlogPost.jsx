import { useEffect, useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { BreadcrumbItem, Breadcrumbs } from '@astryxdesign/core/Breadcrumbs';
import { Button } from '@astryxdesign/core/Button';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { getPostBySlug, getRelatedPosts } from '../../lib/queries';
import { renderMarkdown, estimateReadTime } from '../../lib/markdown';
import { formatDate } from '../../lib/formatDate';
import PageBody from '../../components/public/PageBody';
import PageCover from '../../components/public/PageCover';
import PageMessage from '../../components/public/PageMessage';
import PostRows from '../../components/public/PostRows';
import ShareButton from '../../components/public/ShareButton';
import { useMeta } from '../../hooks/useMeta';

// Defence in depth for rows saved before the server derived embed URLs itself.
function isTrustedEmbedUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return false;
    if (url.hostname === 'www.youtube.com') return url.pathname.startsWith('/embed/');
    if (url.hostname === 'www.instagram.com') return url.pathname.endsWith('/embed');
    return false;
  } catch {
    return false;
  }
}

const PROSE_CLASSES = [
  'max-w-[65ch] text-lg leading-relaxed text-ink [overflow-wrap:anywhere]',
  '[&_:is(h1,h2,h3)]:font-display [&_:is(h1,h2,h3)]:font-medium [&_:is(h1,h2,h3)]:text-ink',
  '[&_h1]:mb-4 [&_h1]:mt-12 [&_h1]:text-[2.25rem] [&_h1]:leading-tight',
  '[&_h2]:mb-3 [&_h2]:mt-12 [&_h2]:text-entry',
  '[&_h3]:mb-2 [&_h3]:mt-8 [&_h3]:text-title',
  '[&>:first-child]:mt-0',
  '[&_p]:mb-5 [&_p]:text-lg [&_p]:leading-relaxed',
  '[&_ul]:mb-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6',
  '[&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6',
  '[&_a]:text-highlight [&_a]:underline [&_a]:underline-offset-4',
  '[&_strong]:font-semibold',
  '[&_blockquote]:my-10 [&_blockquote_p]:font-display [&_blockquote_p]:text-entry',
  '[&_code]:rounded-sm [&_code]:bg-page-muted [&_code]:px-1 [&_code]:font-mono [&_code]:text-base',
  '[&_pre]:mb-5 [&_pre]:overflow-x-auto [&_pre]:bg-page-muted [&_pre]:p-4',
  '[&_img]:my-8 [&_img]:h-auto [&_img]:max-w-full',
  '[&_hr]:my-10 [&_hr]:border-line',
].join(' ');

export default function BlogPost() {
  const { slug } = useParams();
  const { pathname } = useLocation();
  // Results are stored with the slug/post they belong to, so a slow response
  // for a previous slug can never be shown under the current URL.
  const [postState, setPostState] = useState({ slug: null, post: null, error: null });
  const [relatedState, setRelatedState] = useState({ postId: null, posts: [] });

  const loading = postState.slug !== slug;
  const post = loading ? null : postState.post;
  const error = loading ? null : postState.error;
  const postId = post?.id ?? null;
  const pillarId = post?.pillar_id ?? null;
  const relatedLoading = Boolean(pillarId) && relatedState.postId !== postId;
  const related = relatedState.postId === postId ? relatedState.posts : [];

  useMeta({
    title: post?.title,
    description: post?.excerpt?.slice(0, 160) || undefined,
    image: post?.cover_image_url || undefined,
    url: `${window.location.origin}${pathname}`,
  });

  useEffect(() => {
    let cancelled = false;
    getPostBySlug(slug)
      .then((p) => {
        if (!cancelled) setPostState({ slug, post: p, error: null });
      })
      .catch((err) => {
        if (!cancelled) setPostState({ slug, post: null, error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    if (!postId || !pillarId) return undefined;
    let cancelled = false;
    getRelatedPosts(postId, pillarId, 3)
      .then((posts) => {
        if (!cancelled) setRelatedState({ postId, posts });
      })
      .catch(() => {
        if (!cancelled) setRelatedState({ postId, posts: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [postId, pillarId]);

  if (loading) {
    return (
      <PageCover>
        <VStack className="gap-6" aria-busy="true" aria-label="Loading post">
          <Skeleton width="60%" height={56} radius={1} />
          <Skeleton width={200} height={24} radius={1} index={1} />
        </VStack>
      </PageCover>
    );
  }

  if (error || !post) {
    return <PageMessage title="Post not found" links={[{ href: '/blog', label: 'Back to the blog' }]} />;
  }

  const isClip = post.content_type === 'clip';
  const pillar = post.pillars;
  const date = formatDate(post.published_at);
  const pillarBlogUrl = pillar ? `/blog?pillar=${encodeURIComponent(pillar.slug)}` : null;
  const hasPlayer = isClip && isTrustedEmbedUrl(post.embed_url);
  const hasVisual = hasPlayer || Boolean(post.cover_image_url);

  return (
    <VStack as="article" className="bg-page">
      <PageCover>
        <Breadcrumbs>
          <BreadcrumbItem href="/blog">Blog</BreadcrumbItem>
          {pillar && <BreadcrumbItem href={pillarBlogUrl}>{pillar.name}</BreadcrumbItem>}
        </Breadcrumbs>

        <Grid className={`items-center gap-10 lg:gap-16 ${hasVisual ? 'lg:grid-cols-2' : ''}`}>
          <VStack className="gap-8">
            <Heading
              level={1}
              textWrap="balance"
              className="max-w-[24ch] font-display text-section [overflow-wrap:anywhere]"
            >
              {post.title}
            </Heading>
            {isClip && post.excerpt && (
              <Text display="block" color="secondary" className="max-w-[45ch] text-xl leading-normal">
                {post.excerpt}
              </Text>
            )}
            <VStack gap={1}>
              {date && <Text color="secondary">{date}</Text>}
              {!isClip && (
                <Text color="secondary">
                  {post.read_time_minutes ?? estimateReadTime(post.body)} min read
                </Text>
              )}
              {post.tags?.length > 0 && <Text color="secondary">{post.tags.join(', ')}</Text>}
            </VStack>
            <HStack wrap="wrap" gap={3}>
              {isClip && post.external_url && (
                <Button
                  variant="primary"
                  size="lg"
                  label={post.platform === 'instagram' ? 'Watch on Instagram' : 'Watch on YouTube'}
                  href={post.external_url}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              )}
              <ShareButton />
            </HStack>
          </VStack>
          {hasPlayer ? (
            <iframe
              src={post.embed_url}
              title={post.title}
              // Instagram embeds are portrait, with the caption under the video.
              className={
                post.platform === 'instagram'
                  ? 'h-[42rem] w-full max-w-md border-0 bg-cover lg:ml-auto'
                  : 'aspect-video w-full border-0 bg-cover'
              }
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              allowFullScreen
            />
          ) : (
            post.cover_image_url && (
              <img
                src={post.cover_image_url}
                alt=""
                width="960"
                height="640"
                className="aspect-[3/2] w-full object-cover"
              />
            )
          )}
        </Grid>
      </PageCover>

      {!isClip && post.body && (
        <PageBody>
          <VStack
            className={`block lg:mx-auto ${PROSE_CLASSES}`}
            dangerouslySetInnerHTML={{ __html: renderMarkdown(post.body) }}
          />
        </PageBody>
      )}

      {(relatedLoading || related.length > 0) && pillar && (
        <VStack className="bg-page-muted">
          <PageBody>
            <HStack wrap="wrap" align="end" justify="between" className="gap-x-8 gap-y-2">
              <Heading level={2} className="font-display text-section">More in {pillar.name}</Heading>
              <Link href={pillarBlogUrl} hasUnderline>View all</Link>
            </HStack>
            <PostRows posts={related} loading={relatedLoading} count={3} headingLevel={3} />
          </PageBody>
        </VStack>
      )}
    </VStack>
  );
}
