import { Skeleton } from '@astryxdesign/core/Skeleton';
import { VStack } from '@astryxdesign/core/VStack';

export default function TableSkeleton({ rows = 6, height = 44 }) {
  return (
    <VStack gap={2} aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} height={height} radius={1} index={i} />
      ))}
    </VStack>
  );
}
