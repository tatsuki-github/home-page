'use client';

import React, { useActionState, useRef, useEffect, useLayoutEffect, useState, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { useRouter } from 'next/navigation';
import { PostFormData } from '@/types/post';
import { createPost, updatePost, deletePostAction } from '@/app/actions/posts';
import type { ActionResult } from '@/app/actions/posts';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { ImagePicker } from '@/components/admin/ImagePicker';
import { markdownToHtml } from '@/lib/markdown';
import { getPublicImageUrl } from '@/lib/assets';

// ============================================================
// Icon Components
// ============================================================

function MenuIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <line x1="3" y1="6" x2="17" y2="6" />
      <line x1="3" y1="10" x2="17" y2="10" />
      <line x1="3" y1="14" x2="17" y2="14" />
    </svg>
  );
}

function CoverImageIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="6" width="16" height="14" rx="2" />
      <rect x="9" y="8" width="16" height="14" rx="2" />
      <path d="M12 18l3-4 2 2 3-4" />
    </svg>
  );
}

function ThreeDotsIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
      <circle cx="4" cy="10" r="1.5" />
      <circle cx="10" cy="10" r="1.5" />
      <circle cx="16" cy="10" r="1.5" />
    </svg>
  );
}

function PlusCircleIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="8" x2="12" y2="16" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  );
}

function BulletListIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="3" cy="5" r="1" fill="currentColor" stroke="none" />
      <line x1="7" y1="5" x2="16" y2="5" />
      <circle cx="3" cy="9" r="1" fill="currentColor" stroke="none" />
      <line x1="7" y1="9" x2="16" y2="9" />
      <circle cx="3" cy="13" r="1" fill="currentColor" stroke="none" />
      <line x1="7" y1="13" x2="16" y2="13" />
    </svg>
  );
}

function NumberListIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" fontSize="8">
      <text x="2" y="7" style={{ fontSize: '7px' }} stroke="none">1</text>
      <line x1="7" y1="5" x2="16" y2="5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <text x="2" y="11" style={{ fontSize: '7px' }} stroke="none">2</text>
      <line x1="7" y1="9" x2="16" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <text x="2" y="15" style={{ fontSize: '7px' }} stroke="none">3</text>
      <line x1="7" y1="13" x2="16" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function LinkIconSvg() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7.5 10.5a3.5 3.5 0 0 0 5 0l2-2a3.5 3.5 0 0 0-5-5l-1 1" />
      <path d="M10.5 7.5a3.5 3.5 0 0 0-5 0l-2 2a3.5 3.5 0 0 0 5 5l1-1" />
    </svg>
  );
}

function FileUploadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8" />
      <polyline points="10 2 10 8 16 8" />
    </svg>
  );
}

function HrIconSvg() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <rect x="2" y="4" width="14" height="10" rx="2" strokeWidth="1.2" />
      <line x1="5" y1="9" x2="13" y2="9" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <line x1="4" y1="4" x2="12" y2="12" />
      <line x1="12" y1="4" x2="4" y2="12" />
    </svg>
  );
}

// Published status badge
function StatusBadge({ published }: { published: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium leading-none ${
        published
          ? 'bg-[var(--green-100)] text-[var(--green-700)]'
          : 'bg-[var(--neutral-100)] text-[var(--neutral-500)]'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${published ? 'bg-[var(--green-500)]' : 'bg-[var(--neutral-400)]'}`}
      />
      {published ? '公開中' : '下書き'}
    </span>
  );
}

// ============================================================
// Sub-Components
// ============================================================

function ShortcutRow({ label, keys }: { label: string; keys: string[] }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-[13px] text-[var(--neutral-600)]">{label}</span>
      <div className="flex items-center gap-1">
        {keys.map((key, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="text-[var(--neutral-300)] text-xs">+</span>}
            <kbd className="inline-flex items-center justify-center min-w-[24px] h-[22px] px-1.5 text-[11px] bg-[var(--neutral-100)] text-[var(--neutral-500)] rounded border border-[var(--neutral-200)] font-sans">
              {key}
            </kbd>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

// ===== Settings Modal =====

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  slug: string;
  date: string;
  excerpt: string;
  onSlugChange: (v: string) => void;
  onDateChange: (v: string) => void;
  onExcerptChange: (v: string) => void;
  isEdit: boolean;
  originalSlug?: string;
}

function SettingsModal({
  open,
  onClose,
  slug,
  date,
  excerpt,
  onSlugChange,
  onDateChange,
  onExcerptChange,
  isEdit,
  originalSlug,
}: SettingsModalProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (!open) setShowDeleteConfirm(false);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white rounded-xl overflow-hidden mx-4"
        style={{ boxShadow: 'var(--shadow-xl)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--neutral-100)]">
          <h2 className="text-[15px] font-semibold text-[var(--neutral-900)]">記事の設定</h2>
          <button type="button" onClick={onClose} className="text-[var(--neutral-400)] hover:text-[var(--neutral-600)] transition-colors">
            <CloseIcon />
          </button>
        </div>
        <div className="px-6 py-5 space-y-5">
          <div>
            <label className="block text-[13px] font-medium text-[var(--neutral-700)] mb-1.5">Slug</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => onSlugChange(e.target.value)}
              pattern="[a-z0-9-]+"
              className="w-full px-3 py-2 text-sm border border-[var(--neutral-200)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--green-300)] focus:border-transparent transition-shadow bg-white text-[var(--neutral-900)]"
              placeholder="article-slug"
            />
            <p className="mt-1 text-[11px] text-[var(--neutral-400)]">英数字とハイフンのみ</p>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[var(--neutral-700)] mb-1.5">日付</label>
            <input
              type="date"
              value={date}
              onChange={(e) => onDateChange(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[var(--neutral-200)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--green-300)] focus:border-transparent transition-shadow bg-white text-[var(--neutral-900)]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[var(--neutral-700)] mb-1.5">抜粋</label>
            <textarea
              value={excerpt}
              onChange={(e) => onExcerptChange(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 text-sm border border-[var(--neutral-200)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--green-300)] focus:border-transparent transition-shadow bg-white text-[var(--neutral-900)] resize-none"
              placeholder="記事の概要を入力..."
            />
          </div>
          {isEdit && originalSlug && (
            <div className="pt-4 border-t border-[var(--neutral-100)]">
              {showDeleteConfirm ? (
                <div className="space-y-3">
                  <p className="text-[13px] text-[var(--neutral-700)] leading-relaxed">
                    本当に削除しますか？この操作は取り消せません。
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-3 py-1.5 text-[13px] border border-[var(--neutral-200)] rounded-lg text-[var(--neutral-600)] hover:bg-[var(--neutral-50)] transition-colors"
                    >
                      キャンセル
                    </button>
                    <form action={deletePostAction}>
                      <input type="hidden" name="slug" value={originalSlug} />
                      <button
                        type="submit"
                        className="px-3 py-1.5 text-[13px] bg-[var(--red-500)] text-white rounded-lg hover:bg-[var(--red-600)] transition-colors font-medium"
                      >
                        削除する
                      </button>
                    </form>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="text-[13px] text-[var(--red-500)] hover:text-[var(--red-600)] transition-colors"
                >
                  この記事を削除する
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ===== Publish Confirmation Modal =====

interface PublishModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isPublishing: boolean;
  currentlyPublished: boolean;
}

function PublishModal({ open, onClose, onConfirm, isPublishing, currentlyPublished }: PublishModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white rounded-xl overflow-hidden mx-4"
        style={{ boxShadow: 'var(--shadow-xl)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--neutral-100)]">
          <h2 className="text-[15px] font-semibold text-[var(--neutral-900)]">
            {currentlyPublished ? '下書きに戻す' : '記事を公開'}
          </h2>
          <button type="button" onClick={onClose} className="text-[var(--neutral-400)] hover:text-[var(--neutral-600)] transition-colors">
            <CloseIcon />
          </button>
        </div>
        <div className="px-6 py-5">
          <p className="text-sm text-[var(--neutral-600)] leading-relaxed mb-6">
            {currentlyPublished
              ? 'この記事を下書きに戻します。一般公開リストから非表示になります。'
              : 'この記事を公開します。一般公開リストに表示されるようになります。'}
          </p>
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-[var(--neutral-600)] hover:text-[var(--neutral-800)] transition-colors"
            >
              キャンセル
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isPublishing}
              className={`px-5 py-2 text-sm rounded-lg transition-colors disabled:opacity-50 font-medium ${
                currentlyPublished
                  ? 'bg-[var(--neutral-700)] text-white hover:bg-[var(--neutral-800)]'
                  : 'bg-[var(--green-600)] text-white hover:bg-[var(--green-700)]'
              }`}
            >
              {isPublishing ? '処理中...' : currentlyPublished ? '下書きに戻す' : '公開する'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== Add Block Menu =====

interface AddBlockMenuProps {
  open: boolean;
  onSelect: (action: string) => void;
}

function AddBlockMenu({ open, onSelect }: AddBlockMenuProps) {
  if (!open) return null;

  const items = [
    { icon: 'H2', label: '見出し2', action: 'h2' },
    { icon: 'H3', label: '見出し3', action: 'h3' },
    { icon: '🖼', label: '画像', action: 'image' },
    { icon: '❝', label: '引用', action: 'quote' },
    { icon: '•', label: '箇条書きリスト', action: 'ul' },
    { icon: '1.', label: '番号付きリスト', action: 'ol' },
    { icon: '</>', label: 'コードブロック', action: 'code' },
    { icon: '—', label: '区切り線', action: 'hr' },
  ];

  return (
    <div className="absolute left-0 top-8 z-10 bg-white border border-[var(--neutral-200)] rounded-lg py-1 w-52" style={{ boxShadow: 'var(--shadow-lg)' }}>
      {items.map((item) => (
        <button
          key={item.action}
          type="button"
          onClick={() => onSelect(item.action)}
          className="flex items-center gap-3 w-full px-4 py-2.5 text-[13px] text-[var(--neutral-700)] hover:bg-[var(--green-50)] hover:text-[var(--green-700)] transition-colors"
        >
          <span className="w-6 text-center text-[var(--neutral-400)] text-[12px] font-medium">{item.icon}</span>
          {item.label}
        </button>
      ))}
    </div>
  );
}

// ===== Link Popover =====

interface LinkPopoverProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (url: string) => void;
}

function LinkPopover({ open, onClose, onConfirm }: LinkPopoverProps) {
  const [url, setUrl] = useState('');

  useEffect(() => {
    if (!open) setUrl('');
  }, [open]);

  if (!open) return null;

  const handleConfirm = () => {
    const trimmed = url.trim();
    if (trimmed) {
      onConfirm(trimmed);
      setUrl('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center bg-black/20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-white rounded-xl overflow-hidden mx-4 mb-4 sm:mb-0"
        style={{ boxShadow: 'var(--shadow-xl)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4">
          <p className="text-[14px] font-semibold text-[var(--neutral-900)] mb-3">リンクを挿入</p>
          <div className="flex gap-2">
            <input
              autoFocus
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') { e.preventDefault(); handleConfirm(); }
                if (e.key === 'Escape') onClose();
              }}
              placeholder="https://example.com"
              className="flex-1 px-3 py-2 text-sm border border-[var(--neutral-200)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--green-300)] focus:border-transparent bg-white text-[var(--neutral-900)]"
            />
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!url.trim()}
              className="px-4 py-2 bg-[var(--green-600)] text-white text-sm rounded-lg hover:bg-[var(--green-700)] transition-colors font-medium disabled:opacity-40 disabled:cursor-not-allowed"
            >
              挿入
            </button>
          </div>
          <p className="mt-2 text-[11px] text-[var(--neutral-400)]">Enter で挿入、Esc でキャンセル</p>
        </div>
      </div>
    </div>
  );
}

// ===== Mobile Toolbar =====

function MobileToolbar({ onAction }: { onAction: (action: string) => void }) {
  const mobileActions = [
    { label: '見出し2', icon: <span className="font-bold text-[13px]">H2</span>, action: 'h2' },
    { label: '見出し3', icon: <span className="font-bold text-[11px]">H3</span>, action: 'h3' },
    { label: '引用', icon: <span className="text-[16px] leading-none">❝</span>, action: 'quote' },
    { label: 'リスト', icon: <BulletListIcon />, action: 'ul' },
    { label: 'リンク', icon: <LinkIconSvg />, action: 'link' },
    { label: '画像', icon: <FileUploadIcon />, action: 'image' },
    { label: 'コード', icon: <span className="text-[11px] font-mono leading-none">&lt;/&gt;</span>, action: 'code' },
    { label: '区切り線', icon: <HrIconSvg />, action: 'hr' },
  ];

  return (
    <div
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[var(--neutral-200)] flex items-center justify-around px-1"
      style={{ minHeight: '52px', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {mobileActions.map((item) => (
        <button
          key={item.action}
          type="button"
          onClick={() => onAction(item.action)}
          aria-label={item.label}
          title={item.label}
          className="flex items-center justify-center w-9 h-9 text-[var(--neutral-600)] hover:text-[var(--green-600)] hover:bg-[var(--green-50)] rounded-lg transition-colors"
        >
          {item.icon}
        </button>
      ))}
    </div>
  );
}

// ===== Toast Notification =====

type ToastVariant = 'success' | 'error';

interface ToastProps {
  message: string;
  variant: ToastVariant;
}

function Toast({ message, variant }: ToastProps) {
  return (
    <div
      className={`fixed bottom-20 md:bottom-6 right-4 z-[70] flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium animate-fade-in ${
        variant === 'success'
          ? 'bg-[var(--green-700)] text-white'
          : 'bg-[var(--red-600)] text-white'
      }`}
      style={{ boxShadow: 'var(--shadow-lg)' }}
      role="status"
      aria-live="polite"
    >
      {variant === 'success' ? (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 4L6 11L3 8" />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="8" cy="8" r="6" />
          <line x1="8" y1="5" x2="8" y2="8" />
          <circle cx="8" cy="11" r="0.5" fill="currentColor" />
        </svg>
      )}
      {message}
    </div>
  );
}

// ============================================================
// Sidebar Guide Items
// ============================================================

interface GuideItem {
  icon: React.ReactNode;
  label: string;
  action: string;
}

const guideItems: GuideItem[] = [
  { icon: <span className="text-[16px]">＋</span>, label: '追加', action: 'add' },
  { icon: <span className="font-bold text-[13px]">H2</span>, label: '見出し2', action: 'h2' },
  { icon: <span className="font-bold text-[12px]">H3</span>, label: '見出し3', action: 'h3' },
  { icon: <span className="font-bold text-[14px]">B</span>, label: '太字', action: 'bold' },
  { icon: <span className="text-[14px] line-through decoration-2">S</span>, label: '取り消し線', action: 'strikethrough' },
  { icon: <span className="text-[16px] leading-none">❝</span>, label: '引用', action: 'quote' },
  { icon: <BulletListIcon />, label: '箇条書きリスト', action: 'ul' },
  { icon: <NumberListIcon />, label: '番号付きリスト', action: 'ol' },
  { icon: <LinkIconSvg />, label: 'リンク', action: 'link' },
  { icon: <FileUploadIcon />, label: 'ファイルアップロード', action: 'image' },
  { icon: <span className="text-[13px] font-mono">&lt;&gt;</span>, label: 'コード', action: 'code' },
  { icon: <HrIconSvg />, label: '区切り線', action: 'hr' },
];

// ============================================================
// Main Component
// ============================================================

interface NoteStyleEditorProps {
  initialData?: PostFormData;
  initialHtml?: string;
  originalSlug?: string;
}

export function NoteStyleEditor({ initialData, originalSlug }: NoteStyleEditorProps) {
  const isEdit = !!initialData && !!originalSlug;
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const markdownTextareaRef = useRef<HTMLTextAreaElement>(null);
  const lineMeasureRef = useRef<HTMLDivElement>(null);

  // State
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerMode, setPickerMode] = useState<'cover' | 'content'>('content');
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<'markdown' | 'html'>('markdown');
  const [title, setTitle] = useState(initialData?.title || '');
  const [markdownContent, setMarkdownContent] = useState(initialData?.content || '');
  const [htmlPreview, setHtmlPreview] = useState('');
  const [slug, setSlug] = useState(initialData?.slug || `draft-${Date.now()}`);
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || '');
  const [thumbnail, setThumbnail] = useState(initialData?.thumbnail || '');
  const [published, setPublished] = useState(initialData ? initialData.published !== false : false);
  const [toast, setToast] = useState<{ message: string; variant: ToastVariant } | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [charCount, setCharCount] = useState(0);
  const [cursorLineIndex, setCursorLineIndex] = useState(0);
  const [currentLineTop, setCurrentLineTop] = useState(0);
  const [mirrorWidth, setMirrorWidth] = useState<number | null>(null);

  // Platform detection for displaying shortcuts
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.userAgent);

  // Form action
  const createAction = async (
    prevState: ActionResult | null,
    formData: FormData
  ): Promise<ActionResult> => createPost(prevState, formData);

  const updateAction = async (
    prevState: ActionResult | null,
    formData: FormData
  ): Promise<ActionResult> => updatePost(originalSlug!, prevState, formData);

  const action = isEdit ? updateAction : createAction;
  const [state, formAction, isPending] = useActionState<ActionResult | null, FormData>(action, null);

  // Toast helper
  const showToast = useCallback((message: string, variant: ToastVariant) => {
    setToast({ message, variant });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // Update character count when markdown content changes
  useEffect(() => {
    setCharCount(markdownContent.length);
  }, [markdownContent]);

  // Update HTML preview when switching to HTML tab
  useEffect(() => {
    if (editorTab === 'html') {
      markdownToHtml(markdownContent).then(html => {
        setHtmlPreview(html);
      });
    }
  }, [editorTab, markdownContent]);

  // Auto-resize title textarea (preserve scroll position to avoid jump when title grows)
  const autoResizeTitle = useCallback(() => {
    const el = titleRef.current;
    if (!el) return;
    const scrollContainer = el.closest('.overflow-y-auto') as HTMLElement | null;
    const savedScrollTop = scrollContainer?.scrollTop ?? 0;

    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;

    if (scrollContainer) {
      scrollContainer.scrollTop = savedScrollTop;
    }
  }, []);

  // Auto-resize markdown textarea (preserve scroll position)
  const autoResizeMarkdown = useCallback(() => {
    const el = markdownTextareaRef.current;
    if (!el) return;
    const scrollContainer = el.closest('.overflow-y-auto') as HTMLElement | null;
    const savedScrollTop = scrollContainer?.scrollTop ?? 0;

    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;

    if (scrollContainer) {
      scrollContainer.scrollTop = savedScrollTop;
    }
  }, []);

  useEffect(() => {
    autoResizeTitle();
  }, [title, autoResizeTitle]);

  useEffect(() => {
    autoResizeMarkdown();
  }, [markdownContent, autoResizeMarkdown]);

  // Ensure textarea is properly sized when switching back to the Markdown tab
  useEffect(() => {
    if (editorTab === 'markdown') {
      setTimeout(() => {
        autoResizeMarkdown();
      }, 0);
    }
  }, [editorTab, autoResizeMarkdown]);

  // Global keyboard shortcut: ⌘+S to save
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        formRef.current?.requestSubmit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close add menu on outside click
  useEffect(() => {
    if (!showAddMenu) return;
    const handleClick = () => setShowAddMenu(false);
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [showAddMenu]);

  // Update cursor line index from textarea selection (for + icon position)
  // Use textarea.value directly instead of markdownContent state to avoid stale closure:
  // markdownContent may lag behind textarea.value by one render when rapidly pressing Enter,
  // causing cursorLineIndex to be calculated from old content and the button to appear
  // 2-3 rows above the actual cursor line.
  const updateCursorLineFromSelection = useCallback(() => {
    const textarea = markdownTextareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const lineIndex = (textarea.value.substring(0, start).match(/\n/g) || []).length;
    setCursorLineIndex(lineIndex);
  }, []);

  // Measure mirror width from textarea and sync currentLineTop from mirror line positions
  useLayoutEffect(() => {
    const textarea = markdownTextareaRef.current;
    const mirror = lineMeasureRef.current;
    if (!textarea || !mirror) return;

    const width = textarea.offsetWidth;
    setMirrorWidth(width);

    const lineIndex = Math.min(cursorLineIndex, mirror.children.length - 1);
    const lineEl = mirror.children[lineIndex] as HTMLElement | undefined;
    if (lineEl) {
      setCurrentLineTop(lineEl.offsetTop);
    }
  }, [markdownContent, cursorLineIndex]);

  // ResizeObserver: keep mirror width in sync with textarea
  useEffect(() => {
    const textarea = markdownTextareaRef.current;
    if (!textarea) return;
    const ro = new ResizeObserver(() => {
      setMirrorWidth(textarea.offsetWidth);
    });
    ro.observe(textarea);
    return () => ro.disconnect();
  }, [editorTab]);

  // Insert markdown syntax at cursor position
  const insertMarkdown = useCallback((before: string, after: string = '') => {
    const textarea = markdownTextareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = markdownContent.substring(start, end);
    const newText = markdownContent.substring(0, start) + before + selectedText + after + markdownContent.substring(end);

    setMarkdownContent(newText);

    // Set cursor position after insertion
    setTimeout(() => {
      textarea.focus({ preventScroll: true });
      const newPos = start + before.length + selectedText.length;
      textarea.setSelectionRange(newPos, newPos);
    }, 0);
  }, [markdownContent]);

  // Handle link URL confirmed from popover
  const handleLinkConfirm = useCallback((url: string) => {
    setLinkPopoverOpen(false);
    insertMarkdown('[', `](${url})`);
  }, [insertMarkdown]);

  // Handle toolbar/sidebar actions using markdown syntax
  const handleAction = useCallback(
    (actionName: string) => {
      if (actionName === 'add') {
        setShowAddMenu((v) => !v);
        return;
      }
      if (actionName === 'image') {
        setPickerMode('content');
        setPickerOpen(true);
        return;
      }
      if (actionName === 'link') {
        setLinkPopoverOpen(true);
        return;
      }

      // Insert markdown syntax
      switch (actionName) {
        case 'h2':
          insertMarkdown('## ', '\n');
          break;
        case 'h3':
          insertMarkdown('### ', '\n');
          break;
        case 'bold':
          insertMarkdown('**', '**');
          break;
        case 'strikethrough':
          insertMarkdown('~~', '~~');
          break;
        case 'quote':
          insertMarkdown('> ', '\n');
          break;
        case 'ul':
          insertMarkdown('- ', '\n');
          break;
        case 'ol':
          insertMarkdown('1. ', '\n');
          break;
        case 'code':
          insertMarkdown('```\n', '\n```\n');
          break;
        case 'hr':
          insertMarkdown('\n---\n', '');
          break;
      }
    },
    [insertMarkdown]
  );

  // Handle close
  const handleClose = () => {
    if (isEdit) {
      router.push(`/posts/${encodeURIComponent(originalSlug!)}`);
    } else {
      router.push('/admin');
    }
  };

  // Handle publish toggle
  const handlePublishToggle = () => {
    setPublishModalOpen(false);
    flushSync(() => {
      setPublished(!published);
    });
    setTimeout(() => {
      formRef.current?.requestSubmit();
    }, 0);
  };

  // Handle form submission result
  useEffect(() => {
    if (state?.success) {
      setSaveStatus('saved');
      const message = state.published ? '記事を公開しました' : '下書きを保存しました';
      showToast(message, 'success');
      setPublished(state.published !== false);
      setTimeout(() => {
        setSaveStatus('idle');
      }, 3000);
      if (state.slug && state.slug !== slug) {
        setSlug(state.slug);
        if (!isEdit) {
          window.history.replaceState({}, '', `/admin/edit/${state.slug}`);
        }
      }
    } else if (state?.error) {
      setSaveStatus('error');
      showToast('保存に失敗しました', 'error');
    }
  }, [state, isEdit, slug, showToast]);

  // Track saving state
  useEffect(() => {
    if (isPending) {
      setSaveStatus('saving');
    }
  }, [isPending]);

  return (
    <>
      <div className="fixed inset-0 z-50 flex bg-white note-editor-root">
        <form ref={formRef} action={formAction} className="contents">
          {/* Hidden form inputs — content is always synced markdown */}
          <input type="hidden" name="title" value={title} />
          <input type="hidden" name="slug" value={slug} />
          <input type="hidden" name="date" value={date} />
          <input type="hidden" name="excerpt" value={excerpt} />
          <input type="hidden" name="content" value={markdownContent} />
          <input type="hidden" name="thumbnail" value={thumbnail} />
          <input type="hidden" name="published" value={published ? 'true' : 'false'} />

          {/* ===== Left Icon Strip (hamburger only) ===== */}
          <div className="hidden md:flex w-[48px] border-r border-[var(--neutral-100)] flex-col items-center pt-4 shrink-0 bg-white">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2.5 text-[var(--neutral-400)] hover:text-[var(--neutral-600)] rounded-lg hover:bg-[var(--neutral-50)] transition-colors"
              title="エディタガイド"
            >
              <MenuIcon />
            </button>
          </div>

          {/* ===== Guide Sidebar Panel ===== */}
          <div
            className={`hidden md:block border-r border-[var(--neutral-100)] bg-white shrink-0 overflow-hidden transition-all duration-300 ease-in-out ${
              sidebarOpen ? 'w-[260px]' : 'w-0'
            }`}
          >
            <div className="w-[260px] h-full overflow-y-auto">
              <div className="px-5 py-4">
                {/* Collapse button */}
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="text-[var(--neutral-400)] hover:text-[var(--neutral-600)] text-lg mb-5 transition-colors"
                >
                  《
                </button>

                <h2 className="text-[15px] font-bold text-[var(--neutral-900)] mb-5 pb-3 border-b-2 border-[var(--green-400)]">エディタのガイド</h2>

                {/* Buttons section */}
                <div className="mb-8">
                  <h3 className="text-[12px] text-[var(--neutral-400)] mb-3 font-normal">ボタン</h3>
                  <div className="space-y-0.5">
                    {guideItems.map((item) => (
                      <button
                        key={item.action}
                        type="button"
                        onClick={() => handleAction(item.action)}
                        className="flex items-center gap-3 w-full px-2 py-[7px] text-[13px] text-[var(--neutral-700)] hover:bg-[var(--green-50)] hover:text-[var(--green-700)] rounded-md transition-colors"
                      >
                        <span className="w-[20px] h-[20px] flex items-center justify-center text-[var(--neutral-500)] shrink-0">
                          {item.icon}
                        </span>
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Keyboard shortcuts section */}
                <div>
                  <h3 className="text-[12px] text-[var(--neutral-400)] mb-3 font-normal">キーボードショートカット</h3>
                  <div className="space-y-0.5">
                    <ShortcutRow label="元に戻す" keys={isMac ? ['⌘', 'Z'] : ['Ctrl', 'Z']} />
                    <ShortcutRow label="やり直し" keys={isMac ? ['⌘', 'Y'] : ['Ctrl', 'Y']} />
                    <ShortcutRow label="下書き保存" keys={isMac ? ['⌘', 'S'] : ['Ctrl', 'S']} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ===== Main Area ===== */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Top Bar */}
            <div className="flex items-center justify-between px-4 sm:px-6 h-[52px] border-b border-[var(--neutral-100)] shrink-0 bg-white">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="text-[14px] text-[var(--neutral-500)] hover:text-[var(--neutral-800)] transition-colors"
                >
                  閉じる
                </button>
                <StatusBadge published={published} />
              </div>

              <div className="flex items-center gap-2.5">
                {/* Settings (three dots) */}
                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="p-2 text-[var(--neutral-400)] hover:text-[var(--neutral-600)] rounded-lg hover:bg-[var(--neutral-50)] transition-colors"
                  aria-label="記事の設定"
                >
                  <ThreeDotsIcon />
                </button>

                {/* Draft save button */}
                <button
                  type="submit"
                  disabled={isPending}
                  className={`px-4 py-1.5 text-[13px] border rounded-full transition-all disabled:opacity-50 font-medium ${
                    saveStatus === 'saved'
                      ? 'border-[var(--green-400)] text-[var(--green-700)] bg-[var(--green-50)]'
                      : 'border-[var(--neutral-300)] text-[var(--neutral-600)] hover:bg-[var(--neutral-50)] hover:border-[var(--neutral-400)]'
                  }`}
                >
                  {isPending ? '保存中...' : saveStatus === 'saved' ? '✓ 保存済み' : '保存'}
                </button>

                {/* Publish toggle button */}
                <button
                  type="button"
                  onClick={() => setPublishModalOpen(true)}
                  disabled={isPending}
                  className={`px-4 py-1.5 text-[13px] rounded-full transition-all disabled:opacity-50 font-medium ${
                    published
                      ? 'border border-[var(--neutral-300)] text-[var(--neutral-600)] hover:bg-[var(--neutral-50)]'
                      : 'bg-[var(--green-600)] text-white hover:bg-[var(--green-700)]'
                  }`}
                >
                  {published ? '下書きに戻す' : '公開する'}
                </button>
              </div>
            </div>

            {/* Error message */}
            {state?.error && (
              <div className="px-6 py-3 bg-[var(--red-50)] border-b border-[var(--red-100)]">
                <ErrorMessage message={state.error} />
              </div>
            )}

            {/* ===== Editor Content ===== */}
            <div className="flex-1 overflow-y-auto pb-24 md:pb-0">
              <div className="relative max-w-[680px] mx-auto px-6 sm:px-10 py-8 sm:py-12">
                {/* Character count - floating right */}
                <div className="absolute right-4 sm:right-0 top-8 sm:top-12">
                  <span className="text-[12px] text-[var(--neutral-400)]">{charCount.toLocaleString()} 文字</span>
                </div>

                {/* Cover image area */}
                <div className="mb-8">
                  {thumbnail ? (
                    <div className="relative group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumbnail}
                        alt="アイキャッチ画像"
                        className="w-full h-[280px] object-cover rounded-xl"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setPickerMode('cover');
                            setPickerOpen(true);
                          }}
                          className="px-4 py-2 bg-white text-[var(--neutral-700)] text-sm rounded-lg hover:bg-[var(--neutral-100)] transition-colors font-medium"
                        >
                          変更
                        </button>
                        <button
                          type="button"
                          onClick={() => setThumbnail('')}
                          className="px-4 py-2 bg-white text-[var(--red-600)] text-sm rounded-lg hover:bg-[var(--neutral-100)] transition-colors font-medium"
                        >
                          削除
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setPickerMode('cover');
                        setPickerOpen(true);
                      }}
                      className="flex flex-col items-center gap-1.5 rounded-xl bg-[var(--neutral-50)] border-2 border-dashed border-[var(--neutral-300)] px-5 py-3 text-[var(--neutral-400)] hover:text-[var(--green-600)] hover:border-[var(--green-400)] hover:bg-[var(--green-50)] transition-all"
                      title="アイキャッチ画像を追加"
                    >
                      <CoverImageIcon />
                      <span className="text-[11px] font-medium">アイキャッチ</span>
                    </button>
                  )}
                </div>

                {/* Title input */}
                <textarea
                  ref={titleRef}
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    autoResizeTitle();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      markdownTextareaRef.current?.focus({ preventScroll: true });
                    }
                  }}
                  placeholder="記事タイトル"
                  className="note-editor-textarea w-full text-[24px] sm:text-[26px] font-bold text-[var(--neutral-900)] leading-[1.4] mb-6 placeholder:text-[var(--neutral-300)]"
                  rows={1}
                />

                {/* Tab switcher */}
                <div className="flex items-center gap-1 mb-4 border-b border-[var(--neutral-200)]">
                  <button
                    type="button"
                    onClick={() => setEditorTab('markdown')}
                    className={`px-4 py-2 text-[13px] font-medium transition-all duration-200 border-b-2 ${
                      editorTab === 'markdown'
                        ? 'border-[var(--green-600)] text-[var(--neutral-900)]'
                        : 'border-transparent text-[var(--neutral-400)] hover:text-[var(--neutral-600)]'
                    }`}
                  >
                    マークダウン
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorTab('html')}
                    className={`px-4 py-2 text-[13px] font-medium transition-all duration-200 border-b-2 ${
                      editorTab === 'html'
                        ? 'border-[var(--green-600)] text-[var(--neutral-900)]'
                        : 'border-transparent text-[var(--neutral-400)] hover:text-[var(--neutral-600)]'
                    }`}
                  >
                    HTMLプレビュー
                  </button>
                  <a
                    href="/admin/markdown-guide"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto flex items-center gap-1 px-3 py-1 rounded text-[12px] font-medium transition-colors duration-150 mb-0.5"
                    style={{ color: 'var(--neutral-400)', background: 'transparent' }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--green-600)'; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--neutral-400)'; }}
                  >
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="8" cy="8" r="6" />
                      <path d="M8 7v4M8 5.5v.5" />
                    </svg>
                    記法ガイド
                  </a>
                </div>

                {/* Editor content area with + button */}
                <div className="relative">
                  {editorTab === 'markdown' && (
                    <>
                      {/* Flex row: gutter (same height as textarea) + textarea area with mirror */}
                      <div className="flex gap-0 w-full items-stretch">
                        {/* Gutter: full height, + button at current line */}
                        <div className="relative shrink-0 w-10 hidden sm:block" onClick={(e) => e.stopPropagation()}>
                          <div className="absolute inset-0">
                            <div
                              className="absolute left-0 transition-[top] duration-75"
                              style={{ top: `${currentLineTop}px` }}
                            >
                              <button
                                type="button"
                                onClick={() => setShowAddMenu((v) => !v)}
                                className="text-[var(--neutral-300)] hover:text-[var(--green-500)] transition-colors"
                                title="ブロックを追加"
                                aria-label="ブロックを追加"
                              >
                                <PlusCircleIcon />
                              </button>
                              <AddBlockMenu
                                open={showAddMenu}
                                onSelect={(action) => {
                                  handleAction(action);
                                  setShowAddMenu(false);
                                }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Textarea + mirror for line measurement */}
                        <div className="relative flex-1 min-w-0 min-h-[400px]">
                          {/* Mirror: same styles as textarea for accurate line Y */}
                          <div
                            ref={lineMeasureRef}
                            className="absolute left-0 right-0 top-0 overflow-hidden opacity-0 pointer-events-none text-[15px] leading-[1.8] text-[var(--neutral-900)] break-words"
                            style={{
                              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                              width: mirrorWidth ?? undefined,
                            }}
                            aria-hidden
                          >
                            {(markdownContent.split('\n').length ? markdownContent.split('\n') : ['']).map((line, i) => (
                              <div key={i} className="whitespace-pre-wrap">{line || ' '}</div>
                            ))}
                          </div>

                          {/* Markdown textarea editor */}
                          <textarea
                            ref={markdownTextareaRef}
                            value={markdownContent}
                            onChange={(e) => {
                              setMarkdownContent(e.target.value);
                              autoResizeMarkdown();
                            }}
                            onSelect={updateCursorLineFromSelection}
                            onClick={updateCursorLineFromSelection}
                            onKeyUp={updateCursorLineFromSelection}
                            onInput={updateCursorLineFromSelection}
                            placeholder="マークダウンで記事を書いてください..."
                            className="note-editor-textarea w-full min-h-[400px] text-[15px] text-[var(--neutral-900)] leading-[1.8] placeholder:text-[var(--neutral-300)] overflow-hidden bg-transparent relative z-[1]"
                            style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace' }}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {editorTab === 'html' && (
                    <article className="main__article bg-[var(--neutral-50)] rounded-lg overflow-hidden border border-[var(--neutral-200)]">
                      {/* タイトル */}
                      <div className="main__article--title p-4 md:p-6 lg:p-8">
                        <h1 className="mt-3 text-xl md:text-2xl lg:text-3xl font-bold">
                          {title || '（タイトル未設定）'}
                        </h1>
                      </div>
                      {/* サムネイル */}
                      <div className="main__article--thumbnail text-center px-4 md:px-6 lg:px-8">
                        <div style={{ aspectRatio: '1200/630', maxHeight: 630 }} className="w-full mx-auto overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={thumbnail || getPublicImageUrl('fab_logo.jpg')}
                            alt={title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                      {/* 本文 */}
                      <div
                        className="main__article--contents max-w-3xl mx-auto p-4 md:p-6 lg:p-8 leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: htmlPreview }}
                      />
                    </article>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ===== Mobile Toolbar ===== */}
          <MobileToolbar onAction={handleAction} />
        </form>
      </div>

      {/* ===== Settings Modal ===== */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        slug={slug}
        date={date}
        excerpt={excerpt}
        onSlugChange={setSlug}
        onDateChange={setDate}
        onExcerptChange={setExcerpt}
        isEdit={isEdit}
        originalSlug={originalSlug}
      />

      {/* ===== Publish Modal ===== */}
      <PublishModal
        open={publishModalOpen}
        onClose={() => setPublishModalOpen(false)}
        onConfirm={handlePublishToggle}
        isPublishing={isPending}
        currentlyPublished={published}
      />

      {/* ===== Link Popover ===== */}
      <LinkPopover
        open={linkPopoverOpen}
        onClose={() => setLinkPopoverOpen(false)}
        onConfirm={handleLinkConfirm}
      />

      {/* ===== Image Picker ===== */}
      <ImagePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(markdownUrl) => {
          const match = markdownUrl.match(/!\[([^\]]*)\]\(([^)]+)\)/);
          if (match) {
            const imageUrl = match[2];
            const altText = match[1] || '';
            if (pickerMode === 'cover') {
              setThumbnail(imageUrl);
              showToast('アイキャッチ画像を設定しました', 'success');
            } else {
              const textarea = markdownTextareaRef.current;
              if (textarea) {
                const start = textarea.selectionStart;
                const imageMarkdown = `![${altText}](${imageUrl})`;
                const newContent = markdownContent.substring(0, start) + imageMarkdown + markdownContent.substring(start);
                setMarkdownContent(newContent);
                setTimeout(() => {
                  textarea.focus({ preventScroll: true });
                  const newPos = start + imageMarkdown.length;
                  textarea.setSelectionRange(newPos, newPos);
                }, 0);
              }
              showToast('画像を挿入しました', 'success');
            }
          }
          setPickerOpen(false);
        }}
      />

      {/* ===== Toast Notification ===== */}
      {toast && <Toast message={toast.message} variant={toast.variant} />}
    </>
  );
}
