import { VStack } from '@astryxdesign/core/VStack';
import CoverRegion from './CoverRegion';

/** The brown band that opens a page, continuing down from the nav. */
export default function PageCover({ children }) {
  return (
    <CoverRegion>
      <VStack as="header" className="bg-page font-text">
        <VStack className="mx-auto w-full max-w-site gap-8 px-4 pb-14 pt-8 sm:px-16 lg:pb-20 lg:pt-10">
          {children}
        </VStack>
      </VStack>
    </CoverRegion>
  );
}
