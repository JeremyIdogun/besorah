import { Grid } from '@astryxdesign/core/Grid';
import { VStack } from '@astryxdesign/core/VStack';
import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { Text } from '@astryxdesign/core/Text';
import { formatDate } from '../../lib/formatDate';
import ListenLink from './ListenLink';
import SermonArtwork from './SermonArtwork';

function Row({ sermon }) {
  const date = formatDate(sermon.date_preached);
  return (
    <VStack as="li" className="relative border-t border-line">
      <Grid className="grid-cols-[6rem_minmax(0,1fr)] items-start gap-x-4 gap-y-1 py-5 lg:grid-cols-[10rem_minmax(0,7fr)_minmax(0,4fr)_5rem] lg:items-center lg:gap-x-8">
        <SermonArtwork sermon={sermon} isMounted className="row-span-3 lg:row-span-1 lg:row-start-1" />
        <VStack gap={1}>
          <Heading level={3} className="font-display text-title">
            <Link
              href={`/sermon/${sermon.id}`}
              type="inherit"
              color="inherit"
              className="text-ink no-underline after:absolute after:inset-0 hover:text-highlight"
            >
              {sermon.title}
            </Link>
          </Heading>
          {sermon.preacher && <Text color="secondary">{sermon.preacher}</Text>}
        </VStack>
        <VStack>
          {sermon.church && <Text color="secondary">{sermon.church}</Text>}
          {date && <Text color="secondary">{date}</Text>}
        </VStack>
        <VStack align="start" className="lg:items-end">
          <ListenLink sermon={sermon} />
        </VStack>
      </Grid>
    </VStack>
  );
}

/** Sermons as full-width rows: easier to scan by title and preacher than a card grid. */
export default function SermonRows({ sermons, loading, count = 6 }) {
  if (loading) {
    return (
      <VStack gap={5} aria-busy="true" aria-label="Loading sermons">
        {Array.from({ length: count }).map((_, i) => (
          <Skeleton key={i} height={96} radius={1} index={i} />
        ))}
      </VStack>
    );
  }
  return (
    <VStack as="ul" className="m-0 list-none border-b border-line p-0">
      {sermons.map((sermon) => (
        <Row key={sermon.id} sermon={sermon} />
      ))}
    </VStack>
  );
}
