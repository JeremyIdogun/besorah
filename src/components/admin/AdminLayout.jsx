import { useLocation } from 'react-router-dom';
import { usePostHog } from '@posthog/react';
import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import CoverRegion from '../public/CoverRegion';

const LINKS = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/review', label: 'Review queue' },
  { href: '/admin/approved', label: 'Approved' },
  { href: '/admin/shows', label: 'Sources' },
  { href: '/admin/themes', label: 'Themes' },
  { href: '/admin/blog', label: 'Blog' },
];

export default function AdminLayout({ children }) {
  const { pathname } = useLocation();
  const posthog = usePostHog();

  async function handleLogout() {
    await fetch('/api/admin/logout', {
      method: 'POST',
      credentials: 'include',
    });
    posthog.reset();
    window.location.href = '/admin/login';
  }

  return (
    <VStack className="min-h-screen bg-page font-text">
      <CoverRegion>
        <VStack as="header" className="bg-page">
          <HStack
            align="center"
            wrap="wrap"
            className="mx-auto w-full max-w-site gap-x-8 px-4 sm:px-8 lg:min-h-16"
          >
            <Link href="/admin" label="Besorah admin" color="inherit" className="py-3 no-underline">
              <HStack align="center" gap={2}>
                <img src="/branding/besorah_clean_icon.svg" alt="" width="36" height="36" className="-ml-1" />
                <Text className="font-display text-title font-medium text-ink">
                  <Text type="inherit" className="hidden sm:inline">Besorah </Text>
                  <Text type="inherit" className="capitalize sm:normal-case">admin</Text>
                </Text>
              </HStack>
            </Link>
            <HStack
              as="nav"
              aria-label="Admin"
              className="order-last w-full gap-6 overflow-x-auto lg:order-none lg:w-auto lg:flex-1"
            >
              {LINKS.map(({ href, label }) => {
                const isCurrent = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    color="inherit"
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`inline-flex min-h-11 items-center whitespace-nowrap underline-offset-8 hover:text-highlight ${
                      isCurrent ? 'text-ink underline decoration-gold decoration-2' : 'text-ink-soft no-underline'
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </HStack>
            <HStack align="center" gap={2} className="ml-auto">
              <Button variant="ghost" label="View site" href="/" />
              <Button variant="ghost" label="Sign out" onClick={handleLogout} />
            </HStack>
          </HStack>
        </VStack>
      </CoverRegion>
      <VStack as="main" className="mx-auto w-full max-w-site gap-8 px-4 py-8 sm:px-8 lg:py-10">
        {children}
      </VStack>
    </VStack>
  );
}
