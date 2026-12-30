import { Grid } from '@astryxdesign/core/Grid';
import { VStack } from '@astryxdesign/core/VStack';
import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { formatDate } from '../../lib/formatDate';
import { isVideoSermon } from '../../lib/isVideoSermon';
import ListenLink from './ListenLink';
import SermonArtwork from './SermonArtwork';

function TitleLink({ sermon }) {
  return (
    <Link
      href={`/sermon/${sermon.id}`}
      type="inherit"
      color="inherit"
      className="text-ink no-underline after:absolute after:inset-0 hover:text-highlight"
    >
      {sermon.title}
    </Link>
  );
}

function Lead({ sermon }) {
  const date = formatDate(sermon.date_preached);
  const columns = isVideoSermon(sermon)
    ? 'lg:grid-cols-[minmax(0,40rem)_minmax(0,1fr)]'
    : 'lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]';
  return (
    <VStack as="article" className="relative">
      <Grid className={`items-center gap-8 lg:gap-16 ${columns}`}>
        <SermonArtwork sermon={sermon} />
        <VStack className="gap-6">
          <Heading level={3} textWrap="balance" className="max-w-[20ch] font-display text-entry lg:text-section">
            <TitleLink sermon={sermon} />
          </Heading>
          <VStack>
            {sermon.preacher && <Text className="text-xl text-ink">{sermon.preacher}</Text>}
            {sermon.church && <Text color="secondary">{sermon.church}</Text>}
            {date && <Text color="secondary">{date}</Text>}
          </VStack>
          <VStack align="start">
            <ListenLink sermon={sermon} />
          </VStack>
        </VStack>
      </Grid>
    </VStack>
  );
}

function RunnerUp({ sermon }) {
  return (
    <VStack as="article" className="relative border-t border-line-strong pt-6">
      <Grid className="grid-cols-[6rem_minmax(0,1fr)] items-start gap-x-4 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-x-8">
        <SermonArtwork sermon={sermon} isMounted />
        <VStack gap={1}>
          <Heading level={3} className="font-display text-title">
            <TitleLink sermon={sermon} />
          </Heading>
          {sermon.preacher && <Text color="secondary">{sermon.preacher}</Text>}
          <VStack align="start">
            <ListenLink sermon={sermon} />
          </VStack>
        </VStack>
      </Grid>
    </VStack>
  );
}

/** The most played sermon large, the next ones beneath it. */
export default function FeaturedSermons({ sermons }) {
  const [lead, ...rest] = sermons;
  return (
    <VStack className="gap-12 lg:gap-16">
      <Lead sermon={lead} />
      {rest.length > 0 && (
        <Grid className="gap-8 lg:grid-cols-2 lg:gap-16">
          {rest.map((sermon) => (
            <RunnerUp key={sermon.id} sermon={sermon} />
          ))}
        </Grid>
      )}
    </VStack>
  );
}
