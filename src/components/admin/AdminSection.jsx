import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';

/** A titled block of a longer page: what it is on the left, the controls on the right. */
export default function AdminSection({ title, description, children }) {
  return (
    <Grid
      className="grid-cols-[minmax(0,1fr)] gap-6 border-t border-line pt-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12"
    >
      <VStack gap={2}>
        <Heading level={2} className="font-display text-title">{title}</Heading>
        {description && <Text color="secondary">{description}</Text>}
      </VStack>
      <VStack className="min-w-0 gap-6">{children}</VStack>
    </Grid>
  );
}
