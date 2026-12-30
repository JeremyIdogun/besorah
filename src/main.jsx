import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import posthog from 'posthog-js'
import { PostHogProvider } from '@posthog/react'
import './layers.css'
import './index.css'
import { Theme } from '@astryxdesign/core/theme'
import { besorahTheme } from './themes/besorah/besorah.js'
import App from './App.jsx'
import './registerServiceWorker.js'

const posthogKey = import.meta.env.VITE_PUBLIC_POSTHOG_KEY

if (posthogKey) {
  posthog.init(posthogKey, {
    api_host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST || 'https://eu.i.posthog.com',
    capture_pageview: 'history_change',
    defaults: '2026-01-30',
  })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PostHogProvider client={posthog}>
      <Theme theme={besorahTheme} mode="light">
        <App />
      </Theme>
    </PostHogProvider>
  </StrictMode>,
)
