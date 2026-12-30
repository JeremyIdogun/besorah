import { useEffect, useState } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { searchSermons, getPillars } from '../../lib/queries';
import SearchBar from '../../components/public/SearchBar';
import PageBody from '../../components/public/PageBody';
import PageCover from '../../components/public/PageCover';
import ResultPages from '../../components/public/ResultPages';
import SermonRows from '../../components/public/SermonRows';
import ThemeContents from '../../components/public/ThemeContents';
import { scrollToTop } from '../../lib/scrollToTop';
import { useMeta } from '../../hooks/useMeta';

const PAGE_SIZE = 20;

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const parsedPage = parseInt(searchParams.get('page') || '1', 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  // Results are tagged with the query/page they answer; loading is derived
  // from that. The previous results stay visible while the next page loads.
  const [attempt, setAttempt] = useState(0);
  const requestKey = `${q}|${page}|${attempt}`;
  const [result, setResult] = useState({ key: null, sermons: [], total: 0, error: null });
  const loading = Boolean(q) && result.key !== requestKey;
  const { sermons, total } = result;
  const error = loading ? null : result.error;
  const [pillars, setPillars] = useState([]);
  const { pathname, search } = useLocation();

  useEffect(() => {
    getPillars().then(setPillars).catch(() => {});
  }, []);

  useMeta({
    title: q ? `Search: ${q}` : 'Search Sermons',
    url: `${window.location.origin}${pathname}${search}`,
  });

  useEffect(() => {
    if (!q) return undefined;
    let cancelled = false;
    searchSermons(q, { page, pageSize: PAGE_SIZE })
      .then(({ sermons: results, total: count }) => {
        if (!cancelled) setResult({ key: requestKey, sermons: results, total: count, error: null });
      })
      .catch(() => {
        if (!cancelled) {
          setResult((prev) => ({ ...prev, key: requestKey, error: 'Search failed. Please try again.' }));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [q, page, requestKey]);

  function handleSearch(value) {
    setSearchParams({ q: value });
  }

  function goToPage(p) {
    setSearchParams({ q, page: String(p) });
    scrollToTop();
  }

  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  return (
    <VStack className="bg-page">
      <PageCover>
        <Heading level={1} className="font-display text-section">Search sermons</Heading>
        <SearchBar initialValue={q} onSearch={handleSearch} />
      </PageCover>

      <PageBody>
        {error && (
          <Banner
            status="error"
            title={error}
            endContent={<Button label="Retry" onClick={() => setAttempt((n) => n + 1)} />}
          />
        )}

        {q && !error && (
          <VStack gap={2} aria-live="polite">
            <Heading level={2} className="font-display text-entry [overflow-wrap:anywhere]">
              {loading
                ? 'Searching…'
                : `${total === 0 ? 'No' : total} ${total === 1 ? 'result' : 'results'} for “${q}”`}
            </Heading>
            {!loading && total > PAGE_SIZE && (
              <Text color="secondary">Showing {from} to {to}</Text>
            )}
          </VStack>
        )}

        {q && !loading && !error && total === 0 && (
          <HStack wrap="wrap" className="gap-x-8 gap-y-2">
            <Link href="/" hasUnderline>Browse by theme</Link>
            <Link href="/search" hasUnderline>Clear search</Link>
          </HStack>
        )}

        {q && !error && (loading || sermons.length > 0) && <SermonRows sermons={sermons} loading={loading} />}
        {q && !error && !loading && (
          <ResultPages page={page} total={total} pageSize={PAGE_SIZE} onChange={goToPage} />
        )}

        {!q && pillars.length > 0 && <ThemeContents pillars={pillars} isWide />}
      </PageBody>
    </VStack>
  );
}
