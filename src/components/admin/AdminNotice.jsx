import { Banner } from '@astryxdesign/core/Banner';
import { VStack } from '@astryxdesign/core/VStack';

/** The outcome of the last action. Renders nothing until there is one. */
export default function AdminNotice({ error, notice, action }) {
  return (
    <VStack aria-live="polite" className="empty:hidden">
      {error && <Banner key={`error-${error}`} status="error" title={error} endContent={action} />}
      {!error && notice && <Banner key={`notice-${notice}`} status="success" title={notice} isDismissable />}
    </VStack>
  );
}
