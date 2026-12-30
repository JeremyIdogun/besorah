import PageMessage from '../components/public/PageMessage';
import { useMeta } from '../hooks/useMeta';

export default function NotFound() {
  useMeta({ title: 'Page Not Found' });

  return (
    <PageMessage
      title="Page not found"
      text="The page you’re looking for doesn’t exist or has been moved."
    />
  );
}
