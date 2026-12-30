import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { getPillars, getLatestSermons, getPopularSermons } from '../../lib/queries';
import CoverRegion from '../../components/public/CoverRegion';
import FeaturedSermons from '../../components/public/FeaturedSermons';
import SearchBar from '../../components/public/SearchBar';
import SermonRows from '../../components/public/SermonRows';
import ThemeContents from '../../components/public/ThemeContents';
import { useMeta } from '../../hooks/useMeta';

export default function Home() {
  const { pathname } = useLocation();
  useMeta({ url: `${window.location.origin}${pathname}` });
  // Each load is tagged with the attempt it belongs to; loading is derived from
  // that instead of being set synchronously inside the effect.
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState({ attempt: null, pillars: [], latest: [], popular: [], error: null });
  const loading = data.attempt !== attempt;
  const { pillars, latest, popular } = data;
  const error = loading ? null : data.error;

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      getPillars(),
      getLatestSermons(6),
      getPopularSermons(3),
    ]).then(([pillarsResult, latestResult, popularResult]) => {
      if (cancelled) return;
      const pillarsOk = pillarsResult.status === 'fulfilled';
      const latestOk = latestResult.status === 'fulfilled';
      setData({
        attempt,
        pillars: pillarsOk ? pillarsResult.value : [],
        latest: latestOk ? latestResult.value : [],
        popular: popularResult.status === 'fulfilled' ? popularResult.value : [],
        error: !pillarsOk || !latestOk ? 'Some content could not load. Please try again.' : null,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  function fetchData() {
    setAttempt((n) => n + 1);
  }

  // Themes are managed in the admin, so only point newcomers at one that exists.
  const starter = pillars.find((p) => p.slug === 'salvation');

  return (
    <VStack className="bg-page font-text">
      {/* An open book: the title page on the left, the contents on the right */}
      <Grid as="section" className="lg:min-h-spread lg:grid-cols-2">
        <CoverRegion>
          <VStack className="h-full bg-page">
            <VStack
              justify="between"
              className="w-full gap-14 px-4 py-14 sm:px-16 lg:ml-auto lg:min-h-spread lg:max-w-site-half lg:pb-10 lg:pt-16"
            >
              <VStack gap={6}>
                <Heading level={1} textWrap="balance" className="max-w-[14ch] font-display text-hero">
                  Good news, organised by theme
                </Heading>
                <Text display="block" color="secondary" className="max-w-[34ch] text-xl leading-normal">
                  Find Christian preaching that speaks to where you are in your faith.
                </Text>
                <SearchBar />
                {starter && (
                  <Text color="secondary">
                    New to the faith?{' '}
                    <Link href={`/pillar/${starter.slug}`} hasUnderline>
                      Start with {starter.name}
                    </Link>
                  </Text>
                )}
              </VStack>

              <VStack as="figure" className="m-0">
                <Text lang="he" dir="rtl" className="self-start font-display text-hebrew text-gold">
                  בְּשׂוֹרָה
                </Text>
                <Text as="figcaption" color="secondary">
                  Besorah, Hebrew for “good news”
                </Text>
              </VStack>
            </VStack>
          </VStack>
        </CoverRegion>

        <VStack justify="center" className="w-full gap-6 px-4 py-14 sm:px-16 lg:max-w-site-half lg:py-10">
          {error && (
            <Banner
              status="error"
              title={error}
              endContent={<Button label="Retry" onClick={fetchData} />}
            />
          )}
          {(!error || pillars.length > 0) && <ThemeContents pillars={pillars} loading={loading} />}
        </VStack>
      </Grid>

      {popular.length > 0 && (
        <VStack as="section" className="bg-page-muted">
          <VStack className="mx-auto w-full max-w-site gap-12 px-4 py-20 sm:px-16 lg:py-28">
            <VStack gap={3}>
              <Heading level={2} className="font-display text-section">Popular sermons</Heading>
              <Text color="secondary" className="text-xl">Most listened to and watched on Besorah.</Text>
            </VStack>
            <FeaturedSermons sermons={popular} />
          </VStack>
        </VStack>
      )}

      {(latest.length > 0 || loading) && (
        <VStack as="section" className="mx-auto w-full max-w-site gap-10 px-4 py-20 sm:px-16 lg:py-36">
          <Heading level={2} className="font-display text-section">Recently added</Heading>
          <SermonRows sermons={latest} loading={loading} />
        </VStack>
      )}
    </VStack>
  );
}
