import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import PageBody from './PageBody';

const DEFAULT_LINKS = [
  { href: '/', label: 'Browse by theme' },
  { href: '/search', label: 'Search sermons' },
];

/** A page that has nothing to show, with the ways onward. */
export default function PageMessage({ title, text, links = DEFAULT_LINKS }) {
  return (
    <PageBody>
      <VStack className="gap-4">
        <Heading level={1} className="font-display text-section">{title}</Heading>
        {text && <Text color="secondary" className="text-xl">{text}</Text>}
      </VStack>
      <HStack wrap="wrap" className="gap-x-8 gap-y-2">
        {links.map(({ href, label }) => (
          <Link key={href} href={href} hasUnderline className="inline-flex min-h-11 items-center">{label}</Link>
        ))}
      </HStack>
    </PageBody>
  );
}
