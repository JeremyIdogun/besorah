import { useLocation } from 'react-router-dom';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import CoverRegion from './CoverRegion';

const LINKS = [
  // The wordmark already links home, so phones drop this one.
  { href: '/', label: 'Home', className: 'hidden sm:inline-flex' },
  { href: '/search', label: 'Search' },
  // Hidden until there are published posts: { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
];

export default function Navbar() {
  const { pathname } = useLocation();

  return (
    <VStack className="sticky top-0 z-50">
      <CoverRegion>
        <HStack as="header" className="bg-page">
          <HStack
            align="center"
            justify="between"
            className="mx-auto h-[4.5rem] w-full max-w-site px-4 sm:px-16"
          >
            <Link href="/" label="Besorah, home" color="inherit" className="no-underline">
              <HStack align="center" gap={1}>
                <img src="/branding/besorah_clean_icon.svg" alt="" width="48" height="48" className="-ml-2" />
                <Text className="font-display text-title font-medium sm:text-entry text-ink">Besorah</Text>
              </HStack>
            </Link>

            <HStack as="nav" aria-label="Main" align="center" className="gap-4 sm:gap-9">
              {LINKS.map(({ href, label, className = 'inline-flex' }) => {
                const isCurrent = href === '/' ? pathname === '/' : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    color="inherit"
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`${className} min-h-11 items-center text-base underline-offset-8 hover:text-highlight ${
                      isCurrent ? 'text-ink underline decoration-gold decoration-2' : 'text-ink-soft no-underline'
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </HStack>
          </HStack>
        </HStack>
      </CoverRegion>
    </VStack>
  );
}
