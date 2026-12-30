import { useEffect, useState } from 'react';
import { MultiSelector } from '@astryxdesign/core/MultiSelector';
import { getAdminPillars, getPillars } from '../../lib/queries';

/** Picks the themes a sermon belongs to. */
export default function TagSelector({
  selected = [],
  onChange,
  pillars: providedPillars = null,
  source = 'public',
  label = 'Themes',
  isLabelHidden = false,
  isDisabled = false,
}) {
  const usesProvided = Array.isArray(providedPillars);
  const [loaded, setLoaded] = useState({ source: null, pillars: [] });
  const pillars = (usesProvided
    ? providedPillars
    : loaded.source === source ? loaded.pillars : []
  ).toSorted((a, b) => a.name.localeCompare(b.name));

  useEffect(() => {
    if (usesProvided) return undefined;
    let cancelled = false;
    const loader = source === 'admin' ? getAdminPillars : getPillars;
    loader()
      .then((results) => {
        if (!cancelled) setLoaded({ source, pillars: results });
      })
      .catch(console.error);
    return () => {
      cancelled = true;
    };
  }, [usesProvided, source]);

  return (
    <MultiSelector
      label={label}
      isLabelHidden={isLabelHidden}
      isDisabled={isDisabled}
      width="100%"
      placeholder="No themes"
      triggerDisplay="labels"
      hasSearch
      searchPlaceholder="Find a theme"
      options={pillars.map((p) => ({ value: p.id, label: p.name }))}
      value={selected}
      onChange={onChange}
    />
  );
}
