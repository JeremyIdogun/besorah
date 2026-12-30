import { HStack } from '@astryxdesign/core/HStack';
import { Pagination } from '@astryxdesign/core/Pagination';

export default function ResultPages({ page, total, pageSize, onChange }) {
  if (total <= pageSize) return null;
  return (
    <HStack justify="center">
      <Pagination page={page} totalItems={total} pageSize={pageSize} onChange={onChange} hasFirstLast />
    </HStack>
  );
}
