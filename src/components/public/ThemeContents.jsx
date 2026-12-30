import { HStack } from '@astryxdesign/core/HStack';
import { VStack } from '@astryxdesign/core/VStack';
import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { StackItem } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';

/** Descriptions are written as "Sermons on …"; the column heading already says that here. */
function summarise(description) {
  const text = (description || '').replace(/^sermons (on|about) /i, '');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function Entry({ pillar }) {
  const { name, slug, sermon_count: count = 0 } = pillar;
  const description = summarise(pillar.description);
  return (
    <VStack as="li" className="break-inside-avoid">
      <Link
        href={`/pillar/${slug}`}
        label={`${name}, ${count} ${count === 1 ? 'sermon' : 'sermons'}`}
        color="inherit"
        display="block"
        className="group block py-1.5 no-underline"
      >
        <HStack align="end" gap={3}>
          <Text className="font-display text-entry text-ink group-hover:text-highlight">{name}</Text>
          {/* The dotted leader of a printed contents page */}
          <StackItem
            size="fill"
            aria-hidden="true"
            className="mb-2 border-b-2 border-dotted border-line-strong"
          />
          <Text hasTabularNumbers className="font-display text-entry text-ink group-hover:text-highlight">
            {count}
          </Text>
        </HStack>
        {description && (
          <Text display="block" color="secondary" className="pr-12 text-[0.9375rem] leading-snug">
            {description}
          </Text>
        )}
      </Link>
    </VStack>
  );
}

/** Every theme with its sermon count, set like the contents page of a book. */
export default function ThemeContents({ pillars, loading, isWide = false }) {
  return (
    <VStack gap={4}>
      <HStack align="end" justify="between" className="border-b border-ink pb-3">
        <Heading level={2} className="font-display text-title">Browse by theme</Heading>
        <Text color="secondary">Sermons</Text>
      </HStack>
      {loading ? (
        <VStack gap={6} aria-busy="true" aria-label="Loading themes" className="pt-2">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} height={36} radius={1} index={i} />
          ))}
        </VStack>
      ) : pillars.length > 0 ? (
        <VStack
          as="ul"
          className={`m-0 list-none p-0 ${isWide ? 'lg:block lg:columns-2 lg:gap-x-16' : ''}`}
        >
          {pillars.map((pillar) => (
            <Entry key={pillar.id} pillar={pillar} />
          ))}
        </VStack>
      ) : (
        <Text color="secondary">No themes to show yet.</Text>
      )}
    </VStack>
  );
}
