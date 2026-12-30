import { useEffect, useState } from 'react';
import { usePostHog } from '@posthog/react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import CoverRegion from '../../components/public/CoverRegion';

function useNextPath() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  return params.get('next') || '/admin';
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const next = useNextPath();
  const posthog = usePostHog();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [checkingSession, setCheckingSession] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function checkSession() {
      try {
        const res = await fetch('/api/admin/session', { credentials: 'include' });
        const data = await res.json();
        if (!cancelled && data.authenticated) {
          if (data.email) {
            posthog.identify(data.email, {
              email: data.email,
              role: 'admin',
            });
          }
          navigate(next, { replace: true });
          return;
        }
      } catch {
        // Ignore and show login form.
      } finally {
        if (!cancelled) setCheckingSession(false);
      }
    }

    checkSession();
    return () => {
      cancelled = true;
    };
  }, [navigate, next, posthog]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const raw = await res.text();
      let data = null;
      try {
        data = raw ? JSON.parse(raw) : null;
      } catch {
        data = null;
      }

      if (!res.ok) {
        throw new Error(data?.error || `Login failed (${res.status})`);
      }
      posthog.identify(email, {
        email,
        role: 'admin',
      });
      navigate(next, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (checkingSession) {
    return (
      <VStack align="center" justify="center" className="min-h-screen bg-page font-text">
        <Text color="secondary">Checking your session…</Text>
      </VStack>
    );
  }

  return (
    <CoverRegion>
      <VStack align="center" justify="center" className="min-h-screen bg-page px-4 py-12 font-text">
        <VStack as="form" onSubmit={handleSubmit} className="w-full max-w-sm gap-6">
          <img src="/branding/besorah_clean_icon.svg" alt="" width="80" height="80" className="-ml-2" />
          <VStack gap={2}>
            <Heading level={1} className="font-display text-section">Besorah admin</Heading>
            <Text color="secondary">Sign in to manage imports and review sermons.</Text>
          </VStack>
          {error && <Banner status="error" title={error} />}
          <TextInput
            type="email"
            label="Email"
            size="lg"
            width="100%"
            htmlName="email"
            autoComplete="username"
            required
            value={email}
            onChange={setEmail}
            isDisabled={loading}
          />
          <TextInput
            type="password"
            label="Password"
            size="lg"
            width="100%"
            htmlName="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={setPassword}
            isDisabled={loading}
          />
          <Button type="submit" variant="primary" size="lg" label="Sign in" isLoading={loading} />
        </VStack>
      </VStack>
    </CoverRegion>
  );
}
