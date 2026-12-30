import { Theme } from '@astryxdesign/core/theme';
import { besorahTheme } from '../../themes/besorah/besorah.js';

/** A region in the brown "cover" colours: the nav, the title page, the footer. */
export default function CoverRegion({ children }) {
  return (
    <Theme theme={besorahTheme} mode="dark">
      {children}
    </Theme>
  );
}
