'use client';

import { useEditor, EditorContent, Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { useEffect, useImperativeHandle, forwardRef, useCallback } from 'react';

// ============================================================
// Public API
// ============================================================

export interface RichEditorRef {
  getHTML: () => string;
  getText: () => string;
  getCharCount: () => number;
  insertImage: (src: string, alt?: string) => void;
  focus: () => void;
  getEditor: () => Editor | null;
}

interface RichEditorProps {
  /** Initial HTML content */
  initialContent?: string;
  placeholder?: string;
  onChange?: (html: string) => void;
  onCharCountChange?: (count: number) => void;
  className?: string;
}

// ============================================================
// Component
// ============================================================

export const RichEditor = forwardRef<RichEditorRef, RichEditorProps>(
  ({ initialContent = '', placeholder = '最近、調子はどうですか？', onChange, onCharCountChange, className }, ref) => {
    const editor = useEditor({
      immediatelyRender: false,
      extensions: [
        StarterKit.configure({
          heading: { levels: [2, 3] },
          codeBlock: { HTMLAttributes: { class: 'note-code-block' } },
          blockquote: { HTMLAttributes: { class: 'note-blockquote' } },
          horizontalRule: {},
          bulletList: { HTMLAttributes: { class: 'note-bullet-list' } },
          orderedList: { HTMLAttributes: { class: 'note-ordered-list' } },
        }),
        Image.configure({
          inline: false,
          HTMLAttributes: { class: 'note-image' },
        }),
        Link.configure({
          openOnClick: false,
          HTMLAttributes: { class: 'note-link', target: '_blank', rel: 'noopener noreferrer' },
        }),
        Underline,
        TextAlign.configure({
          types: ['heading', 'paragraph'],
        }),
        Placeholder.configure({
          placeholder,
          emptyNodeClass: 'note-placeholder',
        }),
      ],
      content: initialContent,
      editorProps: {
        attributes: {
          class: `note-rich-editor ${className || ''}`,
        },
        // Intercept common bold/strike shortcuts and disable them here
        // so the editor does not toggle bold/strike via keyboard shortcuts.
        handleKeyDown: (_view, event) => {
          try {
            const e = event as KeyboardEvent;
            // Bold: Meta/Ctrl + B
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
              e.preventDefault();
              return true;
            }

            // Strikethrough: Meta/Ctrl + Shift + X (common default)
            if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'x') {
              e.preventDefault();
              return true;
            }
          } catch (err) {
            // swallow — if typing environment differs, don't break editor
          }
          return false;
        },
        handleDrop: (view, event, _slice, moved) => {
          // Handle image drops
          if (!moved && event.dataTransfer?.files?.length) {
            const file = event.dataTransfer.files[0];
            if (file.type.startsWith('image/')) {
              event.preventDefault();
              handleImageUpload(file, view.state.selection.from);
              return true;
            }
          }
          return false;
        },
        handlePaste: (view, event) => {
          // Handle image paste
          const items = event.clipboardData?.items;
          if (!items) return false;
          for (let i = 0; i < items.length; i++) {
            if (items[i].kind === 'file' && items[i].type.startsWith('image/')) {
              event.preventDefault();
              const file = items[i].getAsFile();
              if (file) {
                handleImageUpload(file, view.state.selection.from);
              }
              return true;
            }
          }
          return false;
        },
      },
      onUpdate: ({ editor: e }) => {
        onChange?.(e.getHTML());
        onCharCountChange?.(e.state.doc.textContent.length);
      },
    });

    // Image upload helper
    const handleImageUpload = useCallback(
      async (file: File, _pos?: number) => {
        if (!editor) return;
        try {
          const formData = new FormData();
          formData.append('file', file);
          const response = await fetch('/api/upload-image', {
            method: 'POST',
            body: formData,
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || 'アップロードに失敗しました');

          // Extract image URL from markdown format: ![alt](url)
          const match = data.markdownUrl?.match(/!\[([^\]]*)\]\(([^)]+)\)/);
          if (match) {
            editor.chain().focus().setImage({ src: match[2], alt: match[1] || '' }).run();
          }
        } catch (error) {
          console.error('Upload error:', error);
          alert(`アップロードに失敗しました: ${error instanceof Error ? error.message : ''}`);
        }
      },
      [editor]
    );

    // Expose imperative API
    useImperativeHandle(
      ref,
      () => ({
        getHTML: () => editor?.getHTML() || '',
        getText: () => editor?.state.doc.textContent || '',
        getCharCount: () => editor?.state.doc.textContent.length || 0,
        insertImage: (src: string, alt?: string) => {
          editor?.chain().focus().setImage({ src, alt: alt || '' }).run();
        },
        focus: () => editor?.commands.focus(),
        getEditor: () => editor,
      }),
      [editor]
    );

    // Fire initial char count
    useEffect(() => {
      if (editor) {
        onCharCountChange?.(editor.state.doc.textContent.length);
      }
    }, [editor, onCharCountChange]);

    if (!editor) return null;

    return <EditorContent editor={editor} />;
  }
);

RichEditor.displayName = 'RichEditor';
