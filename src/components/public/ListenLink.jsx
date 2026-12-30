import { Link } from '@astryxdesign/core/Link';
import { isVideoSermon } from '../../lib/isVideoSermon';

/** Opens the sermon where it is hosted. Sits above a row's stretched title link. */
export default function ListenLink({ sermon }) {
  if (!sermon.external_url) return null;
  return (
    <Link
      href={sermon.external_url}
      isExternalLink
      hasUnderline
      className="relative z-10 inline-flex min-h-11 items-center whitespace-nowrap"
    >
      {isVideoSermon(sermon) ? 'Watch' : 'Listen'}
    </Link>
  );
}
