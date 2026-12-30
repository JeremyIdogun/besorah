import { useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import AdminNotice from './AdminNotice';

function extractShowId(input) {
  const value = input.trim();
  if (!value) return { showId: null, error: 'Please enter a Spotify show URL or ID.' };

  if (/spotify\.com\/collection\/your-episodes/i.test(value)) {
    return {
      showId: null,
      error:
        'Your Episodes cannot be added as a show. Use "Connect Spotify" and "Import Saved Episodes" instead.',
    };
  }

  if (/spotify\.com\/playlist\//i.test(value)) {
    return {
      showId: null,
      error: 'Playlist URLs are not supported in Add Show. Use a podcast show URL or show ID.',
    };
  }

  // Handle full Spotify URLs: https://open.spotify.com/show/XXXX
  const match = value.match(/spotify\.com\/show\/([A-Za-z0-9]+)/);
  if (match) return { showId: match[1], error: null };
  // Handle spotify:show:XXXX URIs
  const uri = value.match(/spotify:show:([A-Za-z0-9]+)/);
  if (uri) return { showId: uri[1], error: null };

  if (/^https?:\/\//i.test(value)) {
    return {
      showId: null,
      error: 'Invalid show URL. Please paste a Spotify show URL or show ID.',
    };
  }

  // Assume bare ID
  return { showId: value, error: null };
}

export default function ShowImportForm({ onImported }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const { showId, error: parseError } = extractShowId(input);
    if (parseError) {
      setError(parseError);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/spotify/add-show', {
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
      if (!res.ok) throw new Error(data?.error || 'Failed to import show');
      setSuccess(`Imported “${data.show?.title}” with ${data.episodesImported} episode(s).`);
      setInput('');
      onImported?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <VStack className="gap-4">
      <HStack as="form" align="end" gap={2} onSubmit={handleSubmit}>
        <TextInput
          label="Spotify show link or ID"
          width="100%"
          value={input}
          onChange={setInput}
          placeholder="https://open.spotify.com/show/…"
          isDisabled={loading}
        />
        <Button
          type="submit"
          label="Add show"
          isDisabled={!input.trim()}
          isLoading={loading}
          className="shrink-0"
        />
      </HStack>
      <AdminNotice error={error} notice={success} />
    </VStack>
  );
}
