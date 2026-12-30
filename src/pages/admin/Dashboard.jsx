import { useEffect, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { getAdminStats, getIngestionRuns, getSpotifyShows } from '../../lib/queries';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminNotice from '../../components/admin/AdminNotice';
import AdminStatsPanel from '../../components/admin/AdminStatsPanel';
import IngestionRunList from '../../components/admin/IngestionRunList';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [runs, setRuns] = useState([]);
  const [shows, setShows] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([getAdminStats(), getIngestionRuns(5), getSpotifyShows()]).then(([statsResult, runsResult, showsResult]) => {
      if (cancelled) return;
      if (statsResult.status === 'fulfilled') setStats(statsResult.value);
      if (runsResult.status === 'fulfilled') setRuns(runsResult.value);
      // Only used to name the runs, which fall back to the show's ID.
      if (showsResult.status === 'fulfilled') setShows(showsResult.value);
      setError(statsResult.reason?.message || runsResult.reason?.message || null);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const pending = stats?.unreviewed ?? 0;

  return (
    <>
      <AdminHeader title="Overview" />
      <AdminNotice error={error} />

      {loading ? (
        <Skeleton height={150} radius={1} />
      ) : stats && (
        <Grid className="items-end gap-8 lg:grid-cols-2 lg:gap-16">
          <VStack align="start" className="gap-4 bg-page-muted p-6 lg:p-8">
            <Text className="font-display text-entry text-ink">
              {pending === 0
                ? 'Nothing is waiting for review.'
                : `${pending} ${pending === 1 ? 'sermon is' : 'sermons are'} waiting for review.`}
            </Text>
            {pending > 0 ? (
              <Button variant="primary" label="Open review queue" href="/admin/review" />
            ) : (
              <Button label="Import more sermons" href="/admin/shows" />
            )}
          </VStack>
          <AdminStatsPanel stats={stats} />
        </Grid>
      )}

      <VStack as="section" className="gap-4">
        <Heading level={2} className="font-display text-title">Recent imports</Heading>
        <IngestionRunList runs={runs} shows={shows} loading={loading} />
      </VStack>
    </>
  );
}
