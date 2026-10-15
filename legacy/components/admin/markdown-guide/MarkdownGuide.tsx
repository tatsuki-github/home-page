'use client';

import { useState, useCallback } from 'react';

// ============================================================
// Types
// ============================================================

interface Example {
  label: string;
  syntax: string;
  preview: string; // HTML string to render
}

interface GuideSection {
  id: string;
  title: string;
  icon: string;
  examples: Example[];
}

// ============================================================
// Guide data
// ============================================================

const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'headings',
    title: '見出し',
    icon: 'H',
    examples: [
      {
        label: '大見出し（H2）',
        syntax: '## 大見出しのテキスト',
        preview: '<h2 style="font-size:1.4rem;font-weight:700;margin:0;color:var(--neutral-900)">大見出しのテキスト</h2>',
      },
      {
        label: '小見出し（H3）',
        syntax: '### 小見出しのテキスト',
        preview: '<h3 style="font-size:1.1rem;font-weight:600;margin:0;color:var(--neutral-900)">小見出しのテキスト</h3>',
      },
    ],
  },
  {
    id: 'emphasis',
    title: 'テキスト装飾',
    icon: 'B',
    examples: [
      {
        label: '太字',
        syntax: '**太字のテキスト**',
        preview: '<p style="margin:0"><strong style="font-weight:700;color:var(--neutral-900)">太字のテキスト</strong></p>',
      },
      {
        label: '斜体',
        syntax: '*斜体のテキスト*',
        preview: '<p style="margin:0"><em style="font-style:italic">斜体のテキスト</em></p>',
      },
      {
        label: '打ち消し線',
        syntax: '~~打ち消し線~~',
        preview: '<p style="margin:0"><del style="text-decoration:line-through;color:var(--neutral-400)">打ち消し線</del></p>',
      },
      {
        label: 'インラインコード',
        syntax: '`コード`',
        preview: '<p style="margin:0"><code style="background:var(--neutral-100);padding:0.2em 0.4em;border-radius:4px;font-family:monospace;font-size:0.9em">コード</code></p>',
      },
    ],
  },
  {
    id: 'lists',
    title: 'リスト',
    icon: '≡',
    examples: [
      {
        label: '箇条書きリスト',
        syntax: '- 項目1\n- 項目2\n- 項目3',
        preview: '<ul style="margin:0;padding-left:1.5rem;list-style:disc"><li style="margin-bottom:4px">項目1</li><li style="margin-bottom:4px">項目2</li><li style="margin-bottom:4px">項目3</li></ul>',
      },
      {
        label: '番号付きリスト',
        syntax: '1. 項目1\n2. 項目2\n3. 項目3',
        preview: '<ol style="margin:0;padding-left:1.5rem;list-style:decimal"><li style="margin-bottom:4px">項目1</li><li style="margin-bottom:4px">項目2</li><li style="margin-bottom:4px">項目3</li></ol>',
      },
    ],
  },
  {
    id: 'links',
    title: 'リンク・画像',
    icon: '🔗',
    examples: [
      {
        label: 'リンク',
        syntax: '[リンクテキスト](https://example.com)',
        preview: '<p style="margin:0"><a style="color:var(--green-600);text-decoration:underline;text-underline-offset:2px" href="#">リンクテキスト</a></p>',
      },
      {
        label: '画像',
        syntax: '![代替テキスト](画像のURL)',
        preview: '<p style="margin:0;color:var(--neutral-500);font-size:0.9em">📷 画像が表示されます（ツールバーの画像ボタンで挿入できます）</p>',
      },
    ],
  },
  {
    id: 'blocks',
    title: '引用・コード',
    icon: '"',
    examples: [
      {
        label: '引用',
        syntax: '> 引用のテキスト\n> 複数行にまたがる引用',
        preview: '<blockquote style="border-left:4px solid var(--green-300);padding-left:1rem;margin:0;color:var(--neutral-600);font-style:italic"><p style="margin:0">引用のテキスト<br>複数行にまたがる引用</p></blockquote>',
      },
      {
        label: 'コードブロック',
        syntax: '```\nconst greeting = "こんにちは";\nconsole.log(greeting);\n```',
        preview: '<pre style="background:var(--neutral-100);padding:0.75rem;border-radius:6px;margin:0;overflow-x:auto"><code style="font-family:monospace;font-size:0.9em;color:var(--neutral-800)">const greeting = "こんにちは";\nconsole.log(greeting);</code></pre>',
      },
    ],
  },
  {
    id: 'misc',
    title: 'その他',
    icon: '—',
    examples: [
      {
        label: '水平線（区切り線）',
        syntax: '---',
        preview: '<hr style="border:none;border-top:1px solid var(--neutral-200);margin:0">',
      },
      {
        label: '改行（段落の区切り）',
        syntax: '1行目のテキスト\n\n2行目のテキスト（空行で段落分け）',
        preview: '<p style="margin:0 0 0.5rem">1行目のテキスト</p><p style="margin:0">2行目のテキスト（空行で段落分け）</p>',
      },
    ],
  },
];

// ============================================================
// CopyButton
// ============================================================

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback for older browsers
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [text]);

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-all duration-150"
      style={{
        background: copied ? 'var(--green-100)' : 'var(--neutral-100)',
        color: copied ? 'var(--green-700)' : 'var(--neutral-500)',
        border: `1px solid ${copied ? 'var(--green-200)' : 'var(--neutral-200)'}`,
      }}
      aria-label="記法をコピー"
    >
      {copied ? (
        <>
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="2,6 5,9 10,3" />
          </svg>
          コピー済み
        </>
      ) : (
        <>
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="4" y="4" width="7" height="7" rx="1" />
            <path d="M8 4V2a1 1 0 0 0-1-1H2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h2" />
          </svg>
          コピー
        </>
      )}
    </button>
  );
}

// ============================================================
// ExampleCard
// ============================================================

function ExampleCard({ example }: { example: Example }) {
  return (
    <div
      className="rounded-lg overflow-hidden"
      style={{ border: '1px solid var(--neutral-200)' }}
    >
      <div
        className="px-3 py-1.5 text-[11px] font-medium"
        style={{
          background: 'var(--neutral-50)',
          borderBottom: '1px solid var(--neutral-200)',
          color: 'var(--neutral-500)',
        }}
      >
        {example.label}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2">
        {/* Syntax */}
        <div
          className="p-3 relative"
          style={{ borderRight: '1px solid var(--neutral-200)', background: 'var(--neutral-50)' }}
        >
          <div className="flex items-start justify-between gap-2">
            <pre
              className="text-[12px] leading-relaxed overflow-x-auto flex-1"
              style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', color: 'var(--neutral-700)', whiteSpace: 'pre-wrap', wordBreak: 'break-all', margin: 0 }}
            >
              {example.syntax}
            </pre>
            <CopyButton text={example.syntax} />
          </div>
        </div>
        {/* Preview */}
        <div
          className="p-3"
          style={{ background: 'white' }}
          dangerouslySetInnerHTML={{ __html: example.preview }}
        />
      </div>
    </div>
  );
}

// ============================================================
// Section
// ============================================================

function Section({ section }: { section: GuideSection }) {
  return (
    <section id={section.id} className="scroll-mt-6">
      <div className="flex items-center gap-2 mb-3">
        <span
          className="w-7 h-7 rounded flex items-center justify-center text-[13px] font-bold flex-shrink-0"
          style={{ background: 'var(--green-100)', color: 'var(--green-700)' }}
          aria-hidden="true"
        >
          {section.icon}
        </span>
        <h2
          className="text-[16px] font-semibold"
          style={{ color: 'var(--neutral-900)' }}
        >
          {section.title}
        </h2>
      </div>
      <div className="flex flex-col gap-3">
        {section.examples.map((ex) => (
          <ExampleCard key={ex.label} example={ex} />
        ))}
      </div>
    </section>
  );
}

// ============================================================
// Main Component
// ============================================================

export function MarkdownGuide() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Page header */}
      <div className="mb-8">
        <h1
          className="text-[22px] font-bold mb-2"
          style={{ color: 'var(--neutral-900)' }}
        >
          マークダウン記法ガイド
        </h1>
        <p className="text-[14px]" style={{ color: 'var(--neutral-500)' }}>
          記事を書くときに使えるマークダウン記法の一覧です。左側の記法をコピーして、エディタに貼り付けてください。
        </p>
      </div>

      {/* Table of contents */}
      <nav
        className="mb-8 p-4 rounded-lg flex flex-wrap gap-2"
        style={{ background: 'var(--neutral-50)', border: '1px solid var(--neutral-200)' }}
        aria-label="目次"
      >
        {GUIDE_SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="px-3 py-1 rounded-full text-[12px] font-medium transition-colors duration-150"
            style={{ background: 'var(--green-50)', color: 'var(--green-700)', border: '1px solid var(--green-200)' }}
          >
            {s.title}
          </a>
        ))}
      </nav>

      {/* Sections */}
      <div className="flex flex-col gap-10">
        {GUIDE_SECTIONS.map((section) => (
          <Section key={section.id} section={section} />
        ))}
      </div>

      {/* Footer note */}
      <div
        className="mt-10 p-4 rounded-lg text-[13px]"
        style={{ background: 'var(--green-50)', border: '1px solid var(--green-100)', color: 'var(--green-800)' }}
      >
        <strong>ヒント:</strong> エディタの「プレビュー」タブで、書いた内容が実際にどう表示されるか確認できます。
      </div>
    </div>
  );
}
