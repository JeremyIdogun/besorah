import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { TextInput } from '@astryxdesign/core/TextInput';

/** Colours come from the surrounding theme region, so it needs no light or dark variant. */
export default function SearchBar({ initialValue = '', onSearch, placeholder = 'Title, preacher or church', className = '' }) {
  const [value, setValue] = useState(initialValue);
  // Follow the URL when the query changes from outside, e.g. Back or "Clear search".
  const [lastInitial, setLastInitial] = useState(initialValue);
  if (initialValue !== lastInitial) {
    setLastInitial(initialValue);
    setValue(initialValue);
  }
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    if (!value.trim()) return;
    if (onSearch) {
      onSearch(value.trim());
    } else {
      navigate(`/search?q=${encodeURIComponent(value.trim())}`);
    }
  }

  return (
    <HStack as="form" role="search" gap={2} onSubmit={handleSubmit} className={`w-full max-w-[35rem] font-text ${className}`}>
      <TextInput
        type="search"
        htmlName="q"
        label="Search sermons"
        isLabelHidden
        size="lg"
        width="100%"
        value={value}
        onChange={setValue}
        placeholder={placeholder}
      />
      <Button type="submit" variant="primary" size="lg" label="Search" className="shrink-0" />
    </HStack>
  );
}
