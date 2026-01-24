'use client';

import React from 'react';
import { Modal } from '@/components/ui/Modal';

interface ConfirmDialogProps {
  open: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title = '確認', description, confirmLabel = '削除', cancelLabel = 'キャンセル', onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onCancel} title={title} initialFocusSelector="#confirm-btn">
      <div className="space-y-4">
        {description && <p className="text-sm text-zinc-700 dark:text-zinc-300">{description}</p>}
        <div className="flex items-center justify-end gap-2">
          <button className="px-4 py-2 rounded border border-zinc-300 dark:border-zinc-700" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button id="confirm-btn" className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
