/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#EAE0D0',
        surface: '#FBF4E8',
        'nav-bg': '#3A1806',
        'hero-bg': '#2A1004',
        primary: '#2A1004',
        accent: '#C17B3F',
        gold: '#D4A017',
        'text-main': '#1A0E06',
        'muted-dark': '#9A7A5A',
        'muted-light': '#8A6A4A',
        // Besorah theme tokens: these follow the region's light or dark mode.
        page: 'var(--color-background-body)',
        'page-muted': 'var(--color-background-muted)',
        cover: 'var(--color-background-card)',
        ink: 'var(--color-text-primary)',
        'ink-soft': 'var(--color-text-secondary)',
        highlight: 'var(--color-text-accent)',
        line: 'var(--color-border)',
        'line-strong': 'var(--color-border-emphasized)',
      },
      maxWidth: {
        site: '90rem',
        'site-half': '45rem',
      },
      minHeight: {
        // One screen under the 72px nav.
        spread: 'calc(100dvh - 4.5rem)',
      },
      fontSize: {
        hero: ['clamp(2.75rem, 5vw, 4.5rem)', { lineHeight: '1.04', letterSpacing: '-0.015em' }],
        section: ['clamp(2.125rem, 3.6vw, 3.25rem)', { lineHeight: '1.08', letterSpacing: '-0.01em' }],
        entry: ['clamp(1.5rem, 2vw, 1.75rem)', { lineHeight: '1.2' }],
        title: ['1.375rem', { lineHeight: '1.3' }],
        hebrew: ['clamp(4.5rem, 10vw, 9rem)', { lineHeight: '1.15' }],
      },
      fontFamily: {
        sans: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
        ui: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['var(--font-family-heading)'],
        text: ['var(--font-family-body)'],
      },
      boxShadow: {
        soft: '0 1px 8px rgba(58, 24, 6, 0.04)',
        card: '0 2px 12px rgba(58, 24, 6, 0.06)',
      },
    },
  },
  plugins: [],
};
