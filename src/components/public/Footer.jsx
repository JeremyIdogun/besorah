import { HStack } from '@astryxdesign/core/HStack';
import { VStack } from '@astryxdesign/core/VStack';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import CoverRegion from './CoverRegion';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/search', label: 'Search' },
  // Hidden until there are published posts: { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
];

export default function Footer() {
  return (
    <CoverRegion>
      <VStack as="footer" className="bg-page">
        <VStack className="mx-auto w-full max-w-site gap-12 px-4 py-16 sm:px-16">
          <HStack wrap="wrap" align="end" justify="between" className="gap-8">
            <VStack gap={2}>
              <Text className="font-display text-section text-ink">Besorah</Text>
              <Text color="secondary">Good news, organised by theme.</Text>
            </VStack>
            <HStack as="nav" aria-label="Footer" wrap="wrap" className="gap-x-8">
              {LINKS.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  color="inherit"
                  className="inline-flex min-h-11 items-center text-ink-soft no-underline hover:text-highlight"
                >
                  {label}
                </Link>
              ))}
            </HStack>
          </HStack>
          <Text type="supporting" color="secondary">
            &copy; {new Date().getFullYear()} Besorah. All rights reserved.
          </Text>
        </VStack>
      </VStack>
    </CoverRegion>
  );
}
