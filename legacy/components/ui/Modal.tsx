'use client';

import React, { useEffect, useRef } from 'react';
import { useFocusTrap } from '@/hooks/useFocusTrap';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  initialFocusSelector?: string;
}

export function Modal({ open, onClose, title, children, initialFocusSelector }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useFocusTrap(ref, initialFocusSelector);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6 sm:p-10" onClick={onClose}>
      <div
        className="w-full max-w-5xl rounded-lg bg-white shadow-[var(--shadow-xl)] max-h-[80vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        ref={ref}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="flex items-center justify-between p-4 border-b border-[var(--neutral-200)]">
            <h2 className="text-sm font-semibold text-[var(--neutral-900)]">{title}</h2>
            <button className="text-sm text-[var(--neutral-500)] hover:text-[var(--neutral-700)] transition-colors" onClick={onClose}>
              閉じる
            </button>
          </div>
        )}
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
