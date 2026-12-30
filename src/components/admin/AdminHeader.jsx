import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';

export default function AdminHeader({ title, description, children }) {
  return (
    <HStack wrap="wrap" align="end" justify="between" className="gap-x-8 gap-y-4">
      <VStack gap={1}>
        <Heading level={1} className="font-display text-[2rem] leading-tight [overflow-wrap:anywhere]">{title}</Heading>
        {description && <Text color="secondary">{description}</Text>}
      </VStack>
      {children}
    </HStack>
  );
}
