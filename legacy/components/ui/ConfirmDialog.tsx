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
        {description && <p className="text-sm text-[var(--neutral-600)]">{description}</p>}
        <div className="flex items-center justify-end gap-3">
          <button
            className="px-5 py-2.5 rounded-lg border-2 border-[var(--neutral-300)] text-[var(--neutral-700)] hover:bg-[var(--neutral-100)] transition-all duration-200 font-medium text-sm"
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            id="confirm-btn"
            className="px-5 py-2.5 rounded-lg bg-[var(--red-500)] text-white hover:bg-[var(--red-600)] transition-all duration-200 font-medium text-sm shadow-[0_2px_8px_rgba(220,50,50,0.25)]"
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
