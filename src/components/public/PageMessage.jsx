import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import PageBody from './PageBody';

/** A page that has nothing to show, with the two ways onward. */
export default function PageMessage({ title }) {
  return (
    <PageBody>
      <Heading level={1} className="font-display text-section">{title}</Heading>
      <HStack wrap="wrap" className="gap-x-8 gap-y-2">
        <Link href="/" hasUnderline>Browse by theme</Link>
        <Link href="/search" hasUnderline>Search sermons</Link>
      </HStack>
    </PageBody>
  );
}
