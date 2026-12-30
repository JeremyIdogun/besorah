import { VStack } from '@astryxdesign/core/VStack';

/** The paper under a page's cover, on the same container as the nav. */
export default function PageBody({ as = 'section', children }) {
  return (
    <VStack as={as} className="mx-auto w-full max-w-site gap-8 px-4 py-14 font-text sm:px-16 lg:py-20">
      {children}
    </VStack>
  );
}
