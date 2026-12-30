import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';

/** Copies the current page's address. */
export default function ShareButton() {
  const [copied, setCopied] = useState(false);

  function share() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <Button
      size="lg"
      label={copied ? 'Link copied' : 'Share'}
      icon={copied ? <Check size={18} aria-hidden="true" /> : <Share2 size={18} aria-hidden="true" />}
      onClick={share}
    />
  );
}
