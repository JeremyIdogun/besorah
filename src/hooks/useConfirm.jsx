import { useState } from 'react';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';

const EMPTY = { title: '', description: '', actionLabel: '' };

/**
 * `const [confirm, confirmDialog] = useConfirm()`: render `confirmDialog`, then
 * `if (!(await confirm({ title, description, actionLabel }))) return;`
 */
export function useConfirm() {
  // The text stays after closing so it doesn't blank out during the exit motion.
  const [request, setRequest] = useState(EMPTY);
  const [isOpen, setIsOpen] = useState(false);

  function confirm(options) {
    return new Promise((resolve) => {
      setRequest({ ...options, resolve });
      setIsOpen(true);
    });
  }

  function settle(answer) {
    request.resolve?.(answer);
    setIsOpen(false);
  }

  const dialog = (
    <AlertDialog
      isOpen={isOpen}
      onOpenChange={(open) => { if (!open) settle(false); }}
      title={request.title}
      description={request.description}
      actionLabel={request.actionLabel}
      onAction={() => settle(true)}
    />
  );

  return [confirm, dialog];
}
