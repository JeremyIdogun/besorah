import { Link } from 'react-router-dom';

/** Lets Astryx links use client-side routing for in-app paths. */
export default function RouterLink({ href, to, ref, ...props }) {
  const target = to ?? href ?? '';
  if (typeof target === 'string' && !target.startsWith('/')) {
    return <a ref={ref} href={target} {...props} />;
  }
  return <Link ref={ref} to={target} {...props} />;
}
