import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';

export default function AdminStatsPanel({ stats }) {
  const items = [
    { label: 'Approved sermons', value: stats.approved },
    { label: 'Total sermons', value: stats.total },
    { label: 'Active shows', value: stats.activeShows },
  ];
  return (
    <VStack as="dl" className="m-0 grid grid-cols-3 gap-4 lg:gap-8">
      {items.map(({ label, value }) => (
        <VStack key={label} className="border-t border-line pt-4">
          <VStack as="dt"><Text color="secondary">{label}</Text></VStack>
          <VStack as="dd" className="m-0">
            <Text hasTabularNumbers className="font-display text-[2rem] leading-tight text-ink">{value ?? 0}</Text>
          </VStack>
        </VStack>
      ))}
    </VStack>
  );
}
