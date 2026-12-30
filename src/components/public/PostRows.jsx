import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { formatDate } from '../../lib/formatDate';

const CLIP_LABEL = { youtube: 'YouTube clip', instagram: 'Instagram clip' };

function Row({ post, headingLevel }) {
  const isClip = post.content_type === 'clip';
  const date = formatDate(post.published_at);
  return (
    <VStack as="li" className="relative border-t border-line">
      <Grid className="grid-cols-1 gap-4 py-8 lg:grid-cols-[10rem_minmax(0,1fr)_16rem] lg:gap-8">
        <VStack>
          {date && <Text color="secondary">{date}</Text>}
          {isClip ? (
            <Text color="secondary">{CLIP_LABEL[post.platform] ?? 'Clip'}</Text>
          ) : (
            post.read_time_minutes && <Text color="secondary">{post.read_time_minutes} min read</Text>
          )}
        </VStack>
        <VStack className="gap-3">
          <Heading level={headingLevel} textWrap="balance" className="font-display text-entry">
            <Link
              href={`/blog/${post.slug}`}
              type="inherit"
              color="inherit"
              className="text-ink no-underline after:absolute after:inset-0 hover:text-highlight"
            >
              {post.title}
            </Link>
          </Heading>
          {post.excerpt && (
            <Text display="block" color="secondary" className="max-w-[60ch] text-lg leading-normal">
              {post.excerpt}
            </Text>
          )}
          {post.tags?.length > 0 && <Text color="secondary">{post.tags.join(', ')}</Text>}
        </VStack>
        {post.cover_image_url && (
          <img
            src={post.cover_image_url}
            alt=""
            width="640"
            height="427"
            loading="lazy"
            className="order-first aspect-[3/2] w-full object-cover lg:order-none"
          />
        )}
      </Grid>
    </VStack>
  );
}

/** Blog posts as full-width rows. A post without a cover is simply type. */
export default function PostRows({ posts, loading, count = 4, headingLevel = 2 }) {
  if (loading) {
    return (
      <VStack gap={5} aria-busy="true" aria-label="Loading posts">
        {Array.from({ length: count }).map((_, i) => (
          <Skeleton key={i} height={140} radius={1} index={i} />
        ))}
      </VStack>
    );
  }
  return (
    <VStack as="ul" className="m-0 list-none border-b border-line p-0">
      {posts.map((post) => (
        <Row key={post.id} post={post} headingLevel={headingLevel} />
      ))}
    </VStack>
  );
}
