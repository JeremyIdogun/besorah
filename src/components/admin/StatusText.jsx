import { HStack } from '@astryxdesign/core/HStack';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';

const VARIANT = {
  active: 'success',
  completed: 'success',
  published: 'success',
  failed: 'error',
  running: 'accent',
};

/** A live state such as "completed" or "draft": the word carries it, the dot helps scanning. */
export default function StatusText({ status }) {
  if (!status) return null;
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <HStack align="center" gap={2}>
      <StatusDot variant={VARIANT[status] ?? 'neutral'} label={label} aria-hidden="true" />
      <Text>{label}</Text>
    </HStack>
  );
}
