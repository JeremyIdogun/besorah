import { defineTheme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral';

// Light is the paper of the site; dark is its cover (nav, title page, footer).
// The site picks a mode per region, it does not follow the OS setting.
export const besorahTheme = defineTheme({
  name: 'besorah',
  extends: neutralTheme,
  typography: {
    scale: { base: 16, ratio: 1.25 },
    // Frank Ruhl Libre and Assistant both draw Hebrew and Latin, so the name
    // is set in the same faces as everything else.
    heading: { family: 'Frank Ruhl Libre', fallbacks: 'Georgia, serif', weight: '500' },
    body: { family: 'Assistant', fallbacks: 'system-ui, sans-serif' },
  },
  radius: { base: 2, multiplier: 1 },
  tokens: {
    '--color-background-body': ['#FBF4E8', '#2A1004'],
    '--color-background-surface': ['#FBF4E8', '#2A1004'],
    '--color-background-card': ['#FBF4E8', '#3A1806'],
    '--color-background-popover': ['#FBF4E8', '#3A1806'],
    '--color-background-muted': ['#F0E5D2', '#3A1806'],
    '--color-text-primary': ['#1A0E06', '#FBF0E0'],
    '--color-text-secondary': ['#5E4630', '#D6C0A2'],
    '--color-text-accent': ['#7A4A00', '#E3B338'],
    '--color-accent': ['#2A1004', '#D4A017'],
    '--color-on-accent': ['#FBF4E8', '#1A0E06'],
    '--color-icon-accent': ['#7A4A00', '#D4A017'],
    '--color-border': ['#DCCBAE', '#5C371C'],
    '--color-border-emphasized': ['#A98F68', '#8A6A4A'],
    '--color-border-control': ['#8A6A4A', '#A8835A'],
    '--color-skeleton': ['#E6D8C0', '#4A2510'],
    '--size-element-lg': '52px',
  },
});
