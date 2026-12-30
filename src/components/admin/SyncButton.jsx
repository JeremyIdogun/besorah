import { useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';

export default function SyncButton({ showId, label = 'Sync', onSynced }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function handleSync() {
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const res = await fetch('/api/spotify/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ showId }),
      });
      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }
      if (!res.ok) throw new Error(data?.error || 'Sync failed');
      setResult(
        `Synced: ${data.newEpisodes} new, ${data.skippedExistingEpisodes ?? 0} skipped existing, ${data.failedEpisodes ?? 0} failed.`,
      );
      onSynced?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <VStack gap={1} align="end">
      <Button label={label} isLoading={loading} onClick={handleSync} />
      {result && <Text color="secondary" justify="end">{result}</Text>}
      {error && <Text justify="end" className="text-[color:var(--color-text-error)]">{error}</Text>}
    </VStack>
  );
}
