import { useEffect, useMemo, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { formatDateTime } from '../../lib/formatDate';
import AdminNotice from './AdminNotice';
import AdminSection from './AdminSection';

async function parseApiResponse(res) {
  const raw = await res.text();
  let data = null;
  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    data = null;
  }
  return { data, raw };
}

export default function SpotifyLibraryImportCard({ authState, authReason, onImported }) {
  const [checking, setChecking] = useState(true);
  const [connected, setConnected] = useState(false);
  const [scope, setScope] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  async function loadStatus() {
    setChecking(true);
    try {
      const res = await fetch('/api/spotify/oauth-status');
      const { data, raw } = await parseApiResponse(res);
      if (!res.ok) {
        throw new Error(data?.error || raw || `Failed to fetch Spotify connection status (${res.status})`);
      }
      setConnected(Boolean(data.connected));
      setScope(data.scope || null);
      setExpiresAt(data.expiresAt || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    loadStatus();
  }, []);

  const authMessage = useMemo(() => {
    if (authState === 'success') {
      return { kind: 'success', text: 'Spotify account connected successfully.' };
    }
    if (authState === 'error') {
      return {
        kind: 'error',
        text: `Spotify connection failed${authReason ? `: ${authReason}` : '.'}`,
      };
    }
    return null;
  }, [authState, authReason]);

  async function handleImportSaved() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/spotify/import-saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const { data, raw } = await parseApiResponse(res);
      if (!res.ok) {
        throw new Error(data?.error || raw || `Failed to import saved episodes (${res.status})`);
      }
      setResult(
        `Imported saved episodes: ${data.newEpisodes} new, ${data.skippedExistingEpisodes ?? 0} skipped existing, ${data.skippedEpisodes ?? 0} skipped, ${data.failedEpisodes ?? 0} failed.`,
      );
      onImported?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const authError = authMessage?.kind === 'error' ? authMessage.text : null;
  const authNotice = authMessage?.kind === 'success' ? authMessage.text : null;

  return (
    <AdminSection
      title="Your Spotify library"
      description="Import the episodes you have saved to Your Episodes."
    >
      <VStack gap={1}>
        <Text weight="semibold">
          {checking ? 'Checking the connection…' : connected ? 'Connected to Spotify' : 'Not connected to Spotify'}
        </Text>
        {scope && <Text color="secondary" className="[overflow-wrap:anywhere]">Permissions: {scope}</Text>}
        {expiresAt && <Text color="secondary">Access token expires {formatDateTime(expiresAt)}</Text>}
      </VStack>
      <HStack wrap="wrap" gap={2}>
        <Button
          label="Import saved episodes"
          isDisabled={!connected || checking}
          isLoading={loading}
          onClick={handleImportSaved}
        />
        {/* An API route, so it needs a full page load rather than client routing. */}
        <Button
          variant={connected ? 'ghost' : 'secondary'}
          label={connected ? 'Reconnect Spotify' : 'Connect Spotify'}
          onClick={() => { window.location.href = '/api/spotify/auth/start'; }}
        />
      </HStack>
      <AdminNotice error={error || authError} notice={result || authNotice} />
    </AdminSection>
  );
}
