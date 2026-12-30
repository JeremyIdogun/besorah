import { useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';

// Imported descriptions often run on into links and phone numbers, so long ones start folded.
const FOLD_AT = 700;

export default function SermonDescription({ text }) {
  const [isOpen, setIsOpen] = useState(false);
  const isLong = text.length > FOLD_AT;
  return (
    <VStack align="start" gap={4}>
      <Text
        id="sermon-description"
        as="p"
        display="block"
        className={`max-w-[65ch] whitespace-pre-line text-lg leading-relaxed text-ink [overflow-wrap:anywhere] ${
          isLong && !isOpen ? 'line-clamp-[9]' : ''
        }`}
      >
        {text.trim()}
      </Text>
      {isLong && (
        <Button
          label={isOpen ? 'Show less' : 'Show full description'}
          aria-expanded={isOpen}
          aria-controls="sermon-description"
          onClick={() => setIsOpen((open) => !open)}
        />
      )}
    </VStack>
  );
}
