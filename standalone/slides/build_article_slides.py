#!/usr/bin/env python3
"""Generate article-edit-guide-slides.html (28 slides). Content aligned to home-page source where stated."""
from pathlib import Path

OUT = Path(__file__).with_name("article-edit-guide-slides.html")
TOTAL = 28

# 各スライド末尾のひとこと（余白を意味のある説明で埋める）
BEGINNER_MEMO = {
    2: "まずは「どの順番で画面が出るか」だけ掴めば大丈夫です。細部は該当スライドで再度説明します。",
    3: "「ブラウザで書く → サーバー側でファイル化 → 読者に見せる」の流れをイメージしておくと、あとで迷いにくくなります。",
    4: "ログイン画面はこのサイト専用です。メールアドレスとパスワードをここで入力する方式ではありません。",
    5: "うまく入れないときは、まず「Google のメールが管理者リストに入っているか」を確認してもらうのが近道です。",
    6: "一覧は「今サイトにどんな記事があるか」のホームベースです。ここから開く・作る・直す、の三本柱だけ覚えましょう。",
    7: "新規はいつでも作れます。最初から完璧な文章でなくてよく、まず下書き保存からで問題ありません。",
    8: "削除は戻せない操作です。迷ったら一度閉じて、本当に消してよいか再確認してから進めてください。",
    9: "エディタは画面いっぱいに広がります。左のガイドは「辞書」だと思って、困ったら見返す使い方で十分です。",
    10: "アイキャッチはなくても記事は書けます。後から追加・差し替えもできるので、文章から先に始めても大丈夫です。",
    11: "タイトルは読者が最初に目にする文字です。短く、中身が想像できる言葉を選ぶと親切です。",
    12: "「マークダウン」で書き、「HTMLプレビュー」で見た目をチェック、の二段構えです。プレビューは安心材料として活用してください。",
    13: "ボタンは「覚えなくてもよい」道具です。まずはよく使う太字や見出しだけでも十分スタートできます。",
    14: "行の左の＋は「ここにブロックを足す」という意味です。長い記事ほど、途中挿入で楽になります。",
    15: "プレビューは公開ページの完全コピーではありませんが、段落やリストの崩れを拾うのに向いています。",
    16: "Slug や日付は記事の「名札」です。URL にそのまま出る部分なので、後から変えるとリンクが変わる点に注意してください。",
    17: "わからなければ、Slug は英語の短い単語をハイフンでつなぐ形（例: my-first-post）を真似すると安全です。",
    18: "Markdown は「記号を少し覚える」作業です。一度に全部覚えず、よく使う 3〜4 個からで十分です。",
    19: "見出しは記事の目次の役割もします。# の数が増えるほど、地の文より小さな見出しになります。",
    20: "Enter だけでは段落が分かれないことがあります。空行を 1 行入れる、と覚えておくとトラブルが減ります。",
    21: "装飾記号は半角でそろえるのがコツです。全角の＊や＃にすると意図どおり動かないことがあります。",
    22: "リストは行頭の記号（- や 1.）のあとに、必ず半角スペースを 1 つ入れてください。",
    23: "リンクは [見せたい文字](URL) の形で覚えると早いです。画像はアップロード経由が楽なことが多いです。",
    24: "引用やコードは「ブロックとして独立させる」と読みやすくなります。技術メモを書くときに特に便利です。",
    25: "表は列の揃えが難しいので、まずは列数の少ない表から試すのがおすすめです。",
    26: "保存は下書き、公開は読者に見せる、の違いです。公開前に何度でも保存して構いません。",
    27: "モーダルは最終確認のための画面です。文言を読んでから、意図したボタンだけ押すようにしましょう。",
    28: "繰り返し操作すれば手が覚えます。このスライドはいつでも戻って復習に使ってください。",
}

HEAD = r'''<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>記事の編集ガイド — fukuoka-running</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;600;700&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    :root {
      --green-600: hsl(147, 28%, 45%);
      --green-700: hsl(147, 32%, 36%);
      --green-500: hsl(147, 26%, 55%);
      --green-400: hsl(147, 24%, 60%);
      --green-300: hsl(147, 26%, 70%);
      --green-100: hsl(147, 30%, 90%);
      --green-50: hsl(147, 30%, 96%);
      --neutral-50: hsl(50, 8%, 97%);
      --neutral-100: hsl(50, 6%, 92%);
      --neutral-200: hsl(48, 5%, 84%);
      --neutral-300: hsl(46, 4%, 72%);
      --neutral-400: hsl(44, 2%, 62%);
      --neutral-500: hsl(42, 3%, 50%);
      --neutral-600: hsl(42, 5%, 38%);
      --neutral-700: hsl(44, 8%, 28%);
      --neutral-900: hsl(44, 15%, 15%);
      --red-500: hsl(0, 72%, 50%);
      --red-600: hsl(0, 74%, 42%);
      --mustard: #e6bb34;
      --shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
      --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
    }
    * { font-family: 'Noto Sans JP', 'Hiragino Kaku Gothic ProN', 'Hiragino Sans', YuGothic, sans-serif; }
    #slide-container { position: relative; width: 100vw; height: 100vh; overflow: hidden; }
    .slide {
      position: absolute;
      left: 50%; top: 50%;
      transform: translate(-50%, -50%);
      width: min(100vw, 177.78vh);
      height: min(56.25vw, 100vh);
      display: flex; flex-direction: column; justify-content: flex-start;
      box-sizing: border-box;
      overflow: hidden;
      visibility: hidden;
      background: #fff;
    }
    .slide.slide-current { visibility: visible; z-index: 1; }
    .slide-hd {
      flex-shrink: 0;
      min-height: 4.75rem;
      display: flex; flex-direction: column; justify-content: center;
      padding: 0.45rem 2.25rem;
      border-bottom: 1px solid #e2e8f0;
      background: #fff;
    }
    .slide-num { font-size: 0.75rem; font-weight: 600; color: #94a3b8; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 0.15rem; }
    .slide-title { font-size: 2.125rem; font-weight: 700; color: #0f172a; line-height: 1.18; }
    .slide-sub { font-size: 1.08rem; color: #64748b; margin-top: 0.2rem; line-height: 1.42; }
    .slide-bd {
      flex: 1;
      min-height: 0;
      overflow: hidden;
      padding: 0.85rem 2.25rem 0.75rem;
      display: flex;
      flex-direction: column;
    }
    .slide-fill {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      font-size: 1.1875rem;
      line-height: 1.65;
      color: #334155;
    }
    .slide-fill-main {
      flex: 1;
      min-height: 0;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      gap: 0;
    }
    /* 本文をスライドの残り高さいっぱいに広げる */
    .slide-stack {
      flex: 1 1 0%;
      min-height: 0;
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      overflow: hidden;
      /* カード周りに白い余白 */
      padding: 0.5rem 1rem 0.65rem;
      box-sizing: border-box;
    }
    .slide-memo {
      flex-shrink: 0;
      margin-top: auto;
      padding-top: 0.65rem;
      border-top: 1px solid #e2e8f0;
    }
    .slide-memo-inner {
      border-radius: 0.65rem;
      background: linear-gradient(135deg, #f0fdf4 0%, #f8fafc 100%);
      border: 1px solid #bbf7d0;
      padding: 0.75rem 1.1rem;
      font-size: 1.02rem;
      line-height: 1.58;
      color: #334155;
    }
    .slide-memo-inner strong { color: #166534; font-weight: 700; }
    @page { size: 16in 9in; margin: 0; }
    @media print {
      * { font-family: 'Noto Sans JP', 'Hiragino Kaku Gothic ProN', 'Hiragino Sans', YuGothic, sans-serif !important; }
      #slide-container { width: 100%; height: auto; overflow: visible; }
      body { margin: 0; padding: 0; }
      .slide {
        position: static; transform: none;
        width: 16in; height: 9in;
        visibility: visible; overflow: hidden;
        page-break-after: always; page-break-inside: avoid;
        display: flex; flex-direction: column; justify-content: flex-start;
        box-sizing: border-box;
      }
      .slide:last-child { page-break-after: auto; }
    }
    .mono { font-family: 'SFMono-Regular', Consolas, 'Courier New', monospace; }
    .mock-window { border-radius: 0.5rem; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.08); }
    .mock-topbar { height: 2.5rem; background: #f8fafc; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; padding: 0 0.75rem; gap: 0.4rem; }
    .mock-dot { width: 0.65rem; height: 0.65rem; border-radius: 50%; }
  </style>
</head>
<body class="bg-slate-100 text-slate-900">
<div id="slide-container">
'''

TAIL = r'''
</div>
<script>
  (function () {
    var slides = document.querySelectorAll('.slide');
    var idx = 0;
    function go(i) {
      if (i < 0 || i >= slides.length) return;
      slides[idx].classList.remove('slide-current');
      idx = i;
      slides[idx].classList.add('slide-current');
      try { window.location.hash = idx; } catch (e) {}
    }
    slides[idx].classList.add('slide-current');
    document.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); go(Math.min(idx + 1, slides.length - 1)); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(Math.max(idx - 1, 0)); }
      else if (e.key === 'Home') { e.preventDefault(); go(0); }
      else if (e.key === 'End') { e.preventDefault(); go(slides.length - 1); }
    });
  })();
</script>
</body>
</html>
'''


def hd(n, cat, title, sub):
    return f'''  <div class="slide-hd">
    <p class="slide-num">{n} / {TOTAL} — {cat}</p>
    <p class="slide-title">{title}</p>
    <p class="slide-sub">{sub}</p>
  </div>'''


def sec(n, cat, title, sub, body):
    memo = BEGINNER_MEMO.get(n, "")
    memo_html = ""
    if memo:
        memo_html = f'''    <div class="slide-memo">
      <div class="slide-memo-inner"><strong>初心者向けメモ</strong>　{memo}</div>
    </div>'''
    return f'''<!-- {n}: {title} -->
<section class="slide">
{hd(n, cat, title, sub)}
  <div class="slide-bd">
    <div class="slide-fill">
      <div class="slide-fill-main">
        <div class="slide-stack">
{body}
        </div>
      </div>
{memo_html}
    </div>
  </div>
</section>
'''


slides_html = []

# 1 Title — 16:9 内で縦方向も使う
slides_html.append('''<!-- 1: タイトル -->
<section class="slide flex flex-col bg-gradient-to-br from-[var(--green-50)] to-slate-100">
  <div class="flex-1 flex flex-col justify-between px-12 py-7 min-h-0 gap-5">
    <div>
      <p class="text-base font-semibold uppercase tracking-wider text-[var(--green-600)] mb-3">fukuoka-running 管理者向けガイド</p>
      <h1 class="text-6xl font-bold text-slate-900 tracking-tight leading-tight">記事の編集方法</h1>
      <p class="text-2xl text-slate-600 mt-5 max-w-4xl leading-relaxed">ブラウザだけで記事を書き、保存し、サイトに載せるまでを、画面の見た目に沿って説明します（このリポジトリの実装ベース）。</p>
    </div>
    <div class="flex flex-wrap items-center gap-4 text-lg">
      <span class="inline-flex items-center gap-2 bg-[var(--green-100)] text-[var(--green-700)] font-semibold px-5 py-3 rounded-full shadow-sm">← → またはスペースでスライド切替</span>
      <span class="text-slate-500 font-medium">全 28 枚</span>
    </div>
    <div class="grid grid-cols-2 gap-6 max-w-5xl w-full auto-rows-auto mt-3">
      <div class="rounded-2xl bg-white/90 border border-slate-200/90 px-5 py-4 shadow-md flex flex-col">
        <p class="font-bold text-slate-900 mb-4 text-xl">この資料でわかること</p>
        <ul class="space-y-3 text-lg text-slate-700 list-disc list-inside leading-relaxed">
          <li>ログイン〜管理画面〜エディタの流れ</li>
          <li>保存・公開・設定（Slug など）の意味</li>
          <li>よく使う Markdown の書き方</li>
        </ul>
      </div>
      <div class="rounded-2xl bg-white/90 border border-slate-200/90 px-5 py-4 shadow-md flex flex-col">
        <p class="font-bold text-slate-900 mb-4 text-xl">学び方のすすめ</p>
        <ul class="space-y-3 text-lg text-slate-700 list-disc list-inside leading-relaxed">
          <li>1 枚目から順に読み、実際の画面と見比べる</li>
          <li>一度で覚えなくてよい。操作のたびに戻る辞典として使う</li>
        </ul>
      </div>
    </div>
  </div>
</section>
''')

# 2 TOC
slides_html.append(sec(2, "目次", "このガイドの構成", "画面の流れに沿った目次（環境によっては挙動が異なる場合があります）", '''
<div class="grid grid-cols-4 gap-4 w-full auto-rows-auto">
  <div class="rounded-2xl bg-slate-50 border border-slate-200 px-3 py-3 shadow-sm flex flex-col">
    <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">基礎 (3)</p>
    <ul class="space-y-1.5 text-slate-800 text-base leading-relaxed">
      <li>・サイトの仕組み</li>
    </ul>
  </div>
  <div class="rounded-2xl bg-blue-50 border border-blue-100 px-3 py-3 shadow-sm flex flex-col">
    <p class="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">ログイン・管理 (4–8)</p>
    <ul class="space-y-1.5 text-slate-800 text-base leading-relaxed">
      <li>・ログイン画面・操作</li>
      <li>・管理画面・新規・編集</li>
    </ul>
  </div>
  <div class="rounded-2xl bg-emerald-50 border border-emerald-100 px-3 py-3 shadow-sm flex flex-col">
    <p class="text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-2">エディタ (9–17)</p>
    <ul class="space-y-1.5 text-slate-800 text-base leading-relaxed">
      <li>・全体・カバー・タイトル</li>
      <li>・マークダウン／＋追加／HTML</li>
      <li>・設定・Slug ルール</li>
    </ul>
  </div>
  <div class="rounded-2xl bg-violet-50 border border-violet-100 px-3 py-3 shadow-sm flex flex-col">
    <p class="text-xs font-semibold uppercase tracking-wider text-violet-700 mb-2">Markdown・公開 (18–28)</p>
    <ul class="space-y-1.5 text-slate-800 text-base leading-relaxed">
      <li>・記法の詳細</li>
      <li>・保存／公開確認／まとめ</li>
    </ul>
  </div>
</div>
'''))

# 3 — facts from lib/posts/storage.ts, repository.ts, package.json
slides_html.append(sec(3, "基礎知識", "記事データの流れ（このリポジトリの実装）", "断定はソースに書いてある範囲に限定", '''
<div class="flex flex-col gap-4 w-full">
  <div class="grid grid-cols-3 gap-4 w-full auto-rows-auto">
    <div class="rounded-2xl bg-blue-50 border border-blue-100 border-t-4 border-t-blue-500 px-3 py-3 shadow-sm flex flex-col">
      <p class="text-sm font-semibold text-blue-700 mb-2">① 書く</p>
      <h3 class="text-lg font-bold text-slate-900">管理画面のエディタ</h3>
      <p class="mt-2 text-base text-slate-700 leading-relaxed"><code class="mono bg-blue-100 px-1.5 py-0.5 rounded text-sm">NoteStyleEditor</code> でタイトル・本文（マークダウン）などを編集します。</p>
    </div>
    <div class="rounded-2xl bg-emerald-50 border border-emerald-100 border-t-4 border-t-[var(--green-600)] px-3 py-3 shadow-sm flex flex-col">
      <p class="text-sm font-semibold text-emerald-800 mb-2">② 保存</p>
      <h3 class="text-lg font-bold text-slate-900">Blob の JSON</h3>
      <p class="mt-2 text-base text-slate-700 leading-relaxed"><code class="mono bg-emerald-100 px-1.5 py-0.5 rounded text-sm">savePost</code> が <code class="mono text-sm">スラッグ.json</code> を Azure Blob にアップロード。本文は JSON の <code class="mono text-sm">content</code>（マークダウン）など（<code class="mono text-sm">lib/posts/storage.ts</code>）。</p>
    </div>
    <div class="rounded-2xl bg-violet-50 border border-violet-100 border-t-4 border-t-violet-500 px-3 py-3 shadow-sm flex flex-col">
      <p class="text-sm font-semibold text-violet-700 mb-2">③ 読む</p>
      <h3 class="text-lg font-bold text-slate-900">一覧・記事ページ</h3>
      <p class="mt-2 text-base text-slate-700 leading-relaxed"><code class="mono text-sm">repository.ts</code> が Blob から JSON を取得。公開一覧は <code class="mono text-sm">unstable_cache</code> で最大約 60 秒キャッシュ、管理画面の一覧はキャッシュなし取得（実装差あり）。</p>
    </div>
  </div>
  <p class="flex-shrink-0 text-base text-slate-700 leading-relaxed rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3">ローカルの <code class="mono text-sm">content/posts</code> や .md は移行スクリプト等の文脈でリポジトリに残ることがありますが、<strong>実行時の読み書きパスは上記 Blob 実装が前提</strong>です。本番のインフラ構成が異なる場合はデプロイ設定を確認してください。</p>
  <div class="flex-shrink-0 rounded-xl bg-[var(--neutral-50)] border border-[var(--neutral-200)] px-4 py-3 flex flex-wrap gap-2 text-sm text-slate-700">
    <span class="bg-white border border-slate-200 px-2 py-1 rounded-lg mono">next 16.1.1（package.json）</span>
    <span class="bg-white border border-slate-200 px-2 py-1 rounded-lg mono">next-auth 5 beta（package.json）</span>
    <span class="bg-white border border-slate-200 px-2 py-1 rounded-lg mono">tailwindcss ^4（package.json）</span>
  </div>
</div>
'''))

# 4 Login — app/login/page.tsx + LoginForm + Button（primary lg fullWidth）と同一クラス
slides_html.append(sec(4, "ログイン", "ログイン画面（静的モック）", "app/login/page.tsx / LoginForm.tsx / Button.tsx のクラスをそのまま転記", '''
<div class="flex gap-4 items-stretch flex-1 min-h-0">
  <ul class="w-[220px] shrink-0 text-sm text-slate-800 space-y-2 leading-snug self-start">
    <li>・ルート: <code class="mono">/login</code></li>
    <li>・Provider は <code class="mono">Google</code> のみ（<code class="mono">lib/auth/config.ts</code>）</li>
    <li>・フォームは <code class="mono">Button</code> 1つ（<code class="mono">variant=primary</code> 既定・<code class="mono">size=&quot;lg&quot;</code> <code class="mono">fullWidth</code>）</li>
    <li>・ユーザー名／パスワード欄のコンポーネントはない</li>
  </ul>
  <div class="flex-1 min-w-0 min-h-0 flex items-stretch justify-center overflow-hidden rounded-lg border border-slate-200">
    <div class="w-full max-w-lg mx-auto px-4 py-6 flex flex-1 min-h-0 items-center justify-center bg-gradient-to-b from-[var(--neutral-50)] to-white font-sans">
      <main class="max-w-md w-full mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6">
        <div class="bg-white rounded-xl p-10 border border-[var(--neutral-200)] scale-105" style="box-shadow: var(--shadow-lg)">
          <h1 class="text-4xl font-bold text-[var(--neutral-900)] mb-8 text-center">ログイン</h1>
          <div class="space-y-6">
            <button type="button" disabled class="inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 bg-[var(--green-600)] text-white hover:bg-[var(--green-700)] shadow-[0_2px_8px_rgba(105,173,137,0.3)] hover:shadow-[0_4px_12px_rgba(105,173,137,0.4)] px-8 py-3 text-lg min-h-[48px] w-full opacity-90">Google でログイン</button>
          </div>
        </div>
      </main>
    </div>
  </div>
</div>
'''))

# 5 Login steps
slides_html.append(sec(5, "ログイン", "ログイン操作と制限", "NextAuth のコールバック仕様（メール許可リスト）", '''
<div class="flex gap-6 flex-1 min-h-0 items-stretch">
  <div class="flex-1 min-h-0 space-y-3 text-base overflow-y-auto">
    <div class="flex gap-3 items-start rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <span class="flex-shrink-0 w-7 h-7 rounded-full bg-blue-500 text-white text-sm flex items-center justify-center font-bold">1</span>
      <p class="text-slate-800 leading-relaxed"><strong>Google でログイン</strong> をクリック（<code class="mono text-xs">signIn(&apos;google&apos;, { callbackUrl })</code>）</p>
    </div>
    <div class="flex gap-3 items-start rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <span class="flex-shrink-0 w-7 h-7 rounded-full bg-blue-500 text-white text-sm flex items-center justify-center font-bold">2</span>
      <p class="text-slate-800 leading-relaxed">Google の画面でアカウントを選びます（以降は OAuth の標準的な挙動です）。</p>
    </div>
    <div class="flex gap-3 items-start rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
      <span class="flex-shrink-0 w-7 h-7 rounded-full bg-[var(--green-600)] text-white text-sm flex items-center justify-center font-bold">3</span>
      <p class="text-slate-800 leading-relaxed">成功時は <code class="mono bg-white px-1.5 py-0.5 rounded text-sm">callbackUrl</code> または既定の <code class="mono text-sm">/admin</code> へ（<code class="mono text-xs">LoginForm.tsx</code>）。</p>
    </div>
    <div class="rounded-xl p-4 bg-amber-50 border-l-4 border-amber-400 text-base text-slate-800 leading-relaxed">許可メールは環境変数 <code class="mono text-sm">ADMIN_EMAILS</code>（カンマ区切り。未設定時のデフォルト文字列は <code class="mono text-sm">auth/config.ts</code> 参照）。含まれないメールは <code class="mono text-sm">signIn</code> コールバックが <code class="mono text-sm">false</code> になりログインできません。<strong>現在の <code class="mono text-sm">login/page.tsx</code> はクエリの error を画面表示していません。</strong></div>
  </div>
  <div class="flex-1 min-h-0 flex flex-col items-center justify-start pt-1">
    <div class="mock-window w-full max-w-md flex flex-col max-h-56">
      <div class="mock-topbar"><span class="mock-dot" style="background:#ff5f57"></span><span class="mock-dot" style="background:#ffbd2e"></span><span class="mock-dot" style="background:#28c840"></span><span class="text-xs text-slate-500 ml-2 mono">accounts.google.com</span></div>
      <div class="p-4 bg-white text-center text-sm flex flex-col items-center justify-center py-6">
        <p class="font-semibold text-slate-800 text-base">アカウントの選択</p>
        <p class="text-slate-500 text-sm mb-3">fukuoka-running に移動</p>
        <div class="mx-auto max-w-[200px] border border-slate-200 rounded-xl p-3 flex items-center gap-3 bg-slate-50">
          <div class="w-9 h-9 rounded-full bg-blue-500 text-white text-sm flex items-center justify-center font-bold">管</div>
          <div class="text-left text-sm"><span class="font-semibold block">管理者</span><span class="text-slate-500">admin@…</span></div>
        </div>
      </div>
    </div>
  </div>
</div>
'''))

# 6 Admin — app/admin/(protected)/page.tsx のクラスを転記（Link は button 風 a で代用）
slides_html.append(sec(6, "管理画面", "管理画面（静的モック）", "app/admin/(protected)/page.tsx と同じユーティリティクラス", '''
<div class="flex gap-4 flex-1 min-h-0 items-stretch">
  <ul class="w-[200px] shrink-0 text-sm text-slate-700 space-y-1.5 leading-snug self-start">
    <li>・<code class="mono">min-h-screen bg-gradient-to-b from-zinc-50 to-white</code></li>
    <li>・<code class="mono">main max-w-4xl mx-auto … py-12</code>（省略）</li>
    <li>・記事行 <code class="mono">border-b border-zinc-200 py-8</code></li>
    <li>・サムネ <code class="mono">sm:w-[140px] sm:h-[80px]</code></li>
  </ul>
  <div class="flex-1 min-w-0 min-h-0 overflow-hidden rounded-lg border border-slate-200 shadow-sm text-[11px] leading-tight flex flex-col">
    <div class="flex-1 min-h-0 bg-gradient-to-b from-zinc-50 to-white font-sans overflow-y-auto">
      <main class="max-w-4xl mx-auto px-3 py-4">
        <header class="mb-10">
          <h1 class="text-3xl sm:text-4xl font-bold text-black mb-5 tracking-tight leading-tight">管理画面</h1>
          <div class="flex items-center gap-4">
            <span class="inline-flex items-center px-5 py-2.5 bg-[#e6bb34] text-white rounded-lg font-medium transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-sm">+ 新規作成</span>
          </div>
        </header>
        <div class="space-y-0">
          <article class="border-b border-zinc-200 py-5 first:pt-0">
            <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div class="flex-1 min-w-0">
                <div class="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div class="w-full sm:w-[140px] h-[72px] sm:h-[80px] rounded-md overflow-hidden flex-shrink-0 bg-zinc-300 bg-cover bg-center"></div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-2 mb-0.5 flex-wrap">
                      <h2 class="text-base font-bold text-black leading-tight">サンプル記事タイトル</h2>
                      <span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-green-100 text-green-700 whitespace-nowrap">公開</span>
                    </div>
                    <time class="text-[10px] font-medium text-zinc-500 uppercase tracking-wide">2026-03-01</time>
                    <p class="text-xs leading-relaxed text-zinc-600 line-clamp-2 mt-1">抜粋テキストの例です。</p>
                  </div>
                </div>
              </div>
              <div class="flex gap-2 sm:flex-shrink-0 items-center">
                <span class="flex-1 sm:flex-none inline-flex items-center justify-center px-3 py-1.5 bg-[#e6bb34] rounded-lg font-medium text-xs text-white">表示</span>
                <span class="flex-1 sm:flex-none inline-flex items-center justify-center px-3 py-1.5 bg-[#e6bb34] text-white rounded-lg font-medium text-xs">編集</span>
              </div>
            </div>
          </article>
          <article class="border-b border-zinc-200 py-5">
            <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div class="flex-1 min-w-0">
                <div class="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div class="w-full sm:w-[140px] h-[72px] sm:h-[80px] rounded-md overflow-hidden flex-shrink-0 bg-zinc-200"></div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-2 mb-0.5 flex-wrap">
                      <h2 class="text-base font-bold text-black leading-tight">下書きの例</h2>
                      <span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-zinc-200 text-zinc-600 whitespace-nowrap">下書き</span>
                    </div>
                    <time class="text-[10px] font-medium text-zinc-500 uppercase tracking-wide">2026-02-20</time>
                  </div>
                </div>
              </div>
              <div class="flex gap-2 sm:flex-shrink-0 items-center">
                <span class="inline-flex items-center justify-center px-3 py-1.5 bg-[#e6bb34] text-white rounded-lg font-medium text-xs">表示</span>
                <span class="inline-flex items-center justify-center px-3 py-1.5 bg-[#e6bb34] text-white rounded-lg font-medium text-xs">編集</span>
              </div>
            </div>
          </article>
        </div>
      </main>
    </div>
  </div>
</div>
'''))

# 7 New post
slides_html.append(sec(7, "管理画面", "新規記事を作成する", "+ 新規作成からエディタが開きます", '''
<div class="flex gap-8 flex-1 min-h-0 items-stretch">
  <div class="flex-1 flex flex-col gap-4 text-base">
    <div class="flex gap-3 items-start rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <span class="font-bold text-blue-600 text-lg">1</span>
      <p class="text-slate-800 leading-relaxed">ヘッダー付近の <span class="bg-[#e6bb34] text-white px-3 py-1 rounded-lg text-sm font-medium">+ 新規作成</span>（<code class="mono text-sm">page.tsx</code> と同クラス）</p>
    </div>
    <div class="flex gap-3 items-start rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <span class="font-bold text-blue-600 text-lg">2</span>
      <p class="text-slate-800 leading-relaxed">全画面エディタでタイトル・本文・設定を入力します。</p>
    </div>
    <div class="flex gap-3 items-start rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
      <span class="font-bold text-emerald-700 text-lg">3</span>
      <p class="text-slate-800 leading-relaxed"><strong>保存</strong> または <strong>公開する</strong> で確定します。</p>
    </div>
  </div>
  <div class="flex-1 min-h-0 flex flex-col items-center justify-start pt-1">
    <div class="mock-window w-full max-w-md mx-auto flex flex-col max-h-48">
      <div class="mock-topbar"><span class="text-sm text-slate-500">管理画面</span></div>
      <div class="bg-gradient-to-b from-zinc-50 to-white p-6 flex flex-col justify-end items-end min-h-[7rem]">
        <span class="bg-[#e6bb34] text-white text-base font-medium px-5 py-2.5 rounded-lg shadow-lg ring-2 ring-amber-300">+ 新規作成</span>
      </div>
    </div>
  </div>
</div>
'''))

# 8 Edit delete
slides_html.append(sec(8, "管理画面", "既存記事の編集・削除の入口", "一覧のボタンと、設定モーダル内の削除", '''
<div class="flex flex-col flex-1 min-h-0 gap-4">
  <div class="grid grid-cols-2 gap-5 text-base flex-shrink-0 auto-rows-[minmax(0,auto)]">
    <div class="rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <p class="text-sm font-bold text-slate-600 mb-3">一覧のボタン</p>
      <ul class="text-slate-800 space-y-2 leading-relaxed">
        <li>・<span class="bg-[#e6bb34] text-white px-2 py-0.5 rounded-lg text-sm">表示</span> … 公開ページを確認</li>
        <li>・<span class="bg-[#e6bb34] text-white px-2 py-0.5 rounded-lg text-sm">編集</span> … エディタを開く</li>
      </ul>
    </div>
    <div class="rounded-2xl border border-red-100 bg-red-50 p-5">
      <p class="text-sm font-bold text-red-700 mb-3">削除</p>
      <p class="text-slate-800 leading-relaxed"><code class="mono text-sm">NoteStyleEditor</code> 上部の ⋯ で設定モーダルを開き、編集時のみ <span class="text-red-600 font-semibold">この記事を削除する</span> → 確認後 <code class="mono text-sm bg-red-100 px-1 rounded">削除する</code>（<code class="mono text-sm">deletePostAction</code>）。バックアップがなければ元に戻せません。</p>
    </div>
  </div>
  <div class="mock-window w-full max-w-2xl mx-auto flex flex-col max-h-52">
    <div class="mock-topbar"><span class="text-sm">一覧イメージ</span></div>
    <div class="bg-zinc-50 p-4 flex flex-col justify-center">
      <div class="flex items-center justify-between gap-4 text-base border border-zinc-200 rounded-xl bg-white p-4 shadow-sm">
        <span class="font-bold truncate text-lg">記事タイトル</span>
        <div class="flex gap-2 shrink-0"><span class="bg-[#e6bb34] text-white px-3 py-1.5 rounded-lg font-medium">表示</span><span class="bg-[#e6bb34] text-white px-3 py-1.5 rounded-lg font-medium ring-2 ring-amber-300">編集</span></div>
      </div>
    </div>
  </div>
</div>
'''))

# 9 Editor chrome — accurate
MENU_SVG = '''<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="3" y1="6" x2="17" y2="6"/><line x1="3" y1="10" x2="17" y2="10"/><line x1="3" y1="14" x2="17" y2="14"/></svg>'''
DOTS_SVG = '''<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><circle cx="4" cy="10" r="1.5"/><circle cx="10" cy="10" r="1.5"/><circle cx="16" cy="10" r="1.5"/></svg>'''
COVER_SVG = '''<svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="16" height="14" rx="2"/><rect x="9" y="8" width="16" height="14" rx="2"/><path d="M12 18l3-4 2 2 3-4"/></svg>'''

def _guide_row(icon_inner, label):
    return f'''<button type="button" class="flex items-center gap-2 w-full px-2 py-1 text-[10px] text-[var(--neutral-700)] rounded-md text-left leading-snug"><span class="w-[18px] h-[18px] flex items-center justify-center text-[var(--neutral-500)] shrink-0">{icon_inner}</span>{label}</button>'''

EDITOR_CHROME = f'''
<div class="mock-window overflow-hidden shadow-lg w-full max-w-[920px] mx-auto flex flex-col" style="font-size:12px;line-height:1.35;">
  <div class="flex bg-white" style="height:252px;">
    <div class="flex w-[48px] border-r border-[var(--neutral-100)] flex-col items-center pt-3 shrink-0 bg-white">
      <button type="button" class="p-2 text-[var(--neutral-400)] rounded-lg hover:bg-[var(--neutral-50)]" style="line-height:0">{MENU_SVG}</button>
    </div>
    <div class="w-[260px] border-r border-[var(--neutral-100)] shrink-0 overflow-hidden bg-white">
      <div class="w-[260px] h-full overflow-hidden px-3 py-3">
        <button type="button" class="text-[var(--neutral-400)] text-sm mb-3 leading-none">《</button>
        <h2 class="text-[13px] font-bold text-[var(--neutral-900)] mb-2 pb-2 border-b-2 border-[var(--green-400)]">エディタのガイド</h2>
        <p class="text-[10px] text-[var(--neutral-400)] mb-1 font-normal">ボタン</p>
        <div class="space-y-0 mb-3 max-h-[200px] overflow-y-auto pr-1">
          {_guide_row('<span class="text-[10px]">＋</span>', '追加')}
          {_guide_row('<span class="font-bold text-[9px]">H2</span>', '見出し2')}
          {_guide_row('<span class="font-bold text-[8px]">H3</span>', '見出し3')}
          {_guide_row('<span class="font-bold text-[10px]">B</span>', '太字')}
          {_guide_row('<span class="text-[9px] line-through decoration-2">S</span>', '取り消し線')}
          {_guide_row('<span class="text-[11px] leading-none">❝</span>', '引用')}
          {_guide_row('•', '箇条書きリスト')}
          {_guide_row('1.', '番号付きリスト')}
          {_guide_row('🔗', 'リンク')}
          {_guide_row('⬆', 'ファイルアップロード')}
          {_guide_row('<span class="font-mono text-[8px]">&lt;&gt;</span>', 'コード')}
          {_guide_row('—', '区切り線')}
        </div>
        <p class="text-[10px] text-[var(--neutral-400)] mb-1 font-normal">キーボードショートカット</p>
        <div class="space-y-1 text-[10px] text-[var(--neutral-600)]">
          <div class="flex items-center justify-between py-0.5"><span>元に戻す</span><span class="flex items-center gap-0.5"><kbd class="inline-flex items-center justify-center min-w-[22px] h-[18px] px-1 text-[9px] bg-[var(--neutral-100)] text-[var(--neutral-500)] rounded border border-[var(--neutral-200)]">⌘</kbd><span class="text-[var(--neutral-300)]">+</span><kbd class="inline-flex items-center justify-center min-w-[22px] h-[18px] px-1 text-[9px] bg-[var(--neutral-100)] text-[var(--neutral-500)] rounded border border-[var(--neutral-200)]">Z</kbd></span></div>
          <div class="flex items-center justify-between py-0.5"><span>やり直し</span><span class="flex items-center gap-0.5"><kbd class="inline-flex items-center justify-center min-w-[22px] h-[18px] px-1 text-[9px] bg-[var(--neutral-100)] text-[var(--neutral-500)] rounded border border-[var(--neutral-200)]">⌘</kbd><span class="text-[var(--neutral-300)]">+</span><kbd class="inline-flex items-center justify-center min-w-[22px] h-[18px] px-1 text-[9px] bg-[var(--neutral-100)] text-[var(--neutral-500)] rounded border border-[var(--neutral-200)]">Y</kbd></span></div>
          <div class="flex items-center justify-between py-0.5"><span>下書き保存</span><span class="flex items-center gap-0.5"><kbd class="inline-flex items-center justify-center min-w-[22px] h-[18px] px-1 text-[9px] bg-[var(--neutral-100)] text-[var(--neutral-500)] rounded border border-[var(--neutral-200)]">⌘</kbd><span class="text-[var(--neutral-300)]">+</span><kbd class="inline-flex items-center justify-center min-w-[22px] h-[18px] px-1 text-[9px] bg-[var(--neutral-100)] text-[var(--neutral-500)] rounded border border-[var(--neutral-200)]">S</kbd></span></div>
        </div>
      </div>
    </div>
    <div class="flex-1 flex flex-col min-w-0 bg-white">
      <div class="flex items-center justify-between px-3 sm:px-4 h-[52px] border-b border-[var(--neutral-100)] shrink-0 bg-white">
        <div class="flex items-center gap-2">
          <span class="text-[13px] text-[var(--neutral-500)]">閉じる</span>
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium leading-none bg-[var(--neutral-100)] text-[var(--neutral-500)]"><span class="w-1.5 h-1.5 rounded-full bg-[var(--neutral-400)]"></span>下書き</span>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" class="p-1.5 text-[var(--neutral-400)] rounded-lg hover:bg-[var(--neutral-50)]" style="line-height:0" aria-label="記事の設定">{DOTS_SVG}</button>
          <button type="button" class="px-4 py-1.5 text-[12px] border rounded-full font-medium border-[var(--neutral-300)] text-[var(--neutral-600)]">保存</button>
          <button type="button" class="px-4 py-1.5 text-[12px] rounded-full font-medium text-white bg-[var(--green-600)]">公開する</button>
        </div>
      </div>
      <div class="flex-1 overflow-hidden px-4 py-3 relative" style="max-width:100%;">
        <div class="absolute right-3 top-3 text-[11px] text-[var(--neutral-400)]">1,234 文字</div>
        <div class="mb-3 flex flex-col items-center gap-1 rounded-xl bg-[var(--neutral-50)] border-2 border-dashed border-[var(--neutral-300)] px-4 py-3 text-[var(--neutral-400)]" style="margin-top:18px">
          {COVER_SVG}
          <span class="text-[10px] font-medium">アイキャッチ</span>
        </div>
        <div class="text-[15px] font-bold text-[var(--neutral-900)] leading-snug mb-2">記事タイトル</div>
        <div class="flex items-center gap-1 mb-2 border-b border-[var(--neutral-200)]">
          <span class="px-4 py-2 text-[11px] font-medium border-b-2 border-[var(--green-600)] text-[var(--neutral-900)]">マークダウン</span>
          <span class="px-4 py-2 text-[11px] font-medium border-b-2 border-transparent text-[var(--neutral-400)]">HTMLプレビュー</span>
        </div>
        <pre class="mono text-[11px] text-[var(--neutral-900)] leading-relaxed whitespace-pre-wrap" style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace">## 見出し
本文 **太字**</pre>
      </div>
    </div>
  </div>
</div>
'''

slides_html.append(sec(9, "エディタ", "エディタ全体（静的モック）", "NoteStyleEditor.tsx の主要寸法・クラスを転記（本番は md 未満でストリップ／ガイド非表示）", f'''
<div class="flex gap-5 flex-1 min-h-0 items-stretch">
  <ul class="w-[min(30%,220px)] shrink-0 text-base text-slate-800 space-y-3 leading-snug self-start pt-1">
    <li>・全画面オーバーレイ（<code class="mono text-sm">fixed inset-0 … flex bg-white</code>）</li>
    <li>・左の細い列 <code class="mono text-sm">w-[48px]</code> ＋ ガイド <code class="mono text-sm">w-[260px]</code></li>
    <li>・上のバー <code class="mono text-sm">h-[52px]</code>：ステータス・保存（枠線の丸ボタン）・公開（緑の丸ボタン）</li>
  </ul>
  <div class="flex-1 min-w-0 flex flex-col items-center justify-start overflow-visible pt-1">{EDITOR_CHROME}</div>
</div>
'''))

# 10 Cover — 空状態 button のクラスを NoteStyleEditor から転記
slides_html.append(sec(10, "エディタ", "カバー画像（アイキャッチ）", "ImagePicker / サムネ利用はコード上の接続に依存", '''
<div class="grid grid-cols-2 gap-6 w-full items-start">
  <div class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-800 flex flex-col">
    <p class="font-bold text-slate-700 mb-4 text-xl">実装メモ</p>
    <ul class="space-y-2 list-disc list-inside leading-relaxed">
      <li>空状態は <code class="mono text-sm">thumbnail</code> が偽のときの <code class="mono text-sm">button</code></li>
      <li>クリックで <code class="mono text-sm">pickerMode=&apos;cover&apos;</code> の <code class="mono text-sm">ImagePicker</code></li>
      <li>設定後は管理一覧のサムネ・プレビュー側で URL を参照（表示は各ページのマークアップ次第）</li>
    </ul>
  </div>
  <div class="flex flex-col items-center justify-center py-2">
    <button type="button" class="flex flex-col items-center gap-2 rounded-2xl bg-[var(--neutral-50)] border-2 border-dashed border-[var(--neutral-300)] px-8 py-6 text-[var(--neutral-400)] hover:text-[var(--green-600)] hover:border-[var(--green-400)] hover:bg-[var(--green-50)] transition-all">
      <svg width="48" height="48" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="16" height="14" rx="2"/><rect x="9" y="8" width="16" height="14" rx="2"/><path d="M12 18l3-4 2 2 3-4"/></svg>
      <span class="text-lg font-semibold">アイキャッチ</span>
    </button>
  </div>
</div>
<p class="text-sm text-slate-600 flex-shrink-0">右のボタンはソースと同じユーティリティクラスの静的再現です。</p>
'''))

# 11 Title
slides_html.append(sec(11, "エディタ", "記事タイトル", "プレースホルダー「記事タイトル」・大きめの太字", '''
<div class="flex gap-10 items-stretch flex-1 min-h-0 min-w-0">
  <ul class="flex-1 min-h-0 text-lg text-slate-800 space-y-4 leading-relaxed flex flex-col justify-start pt-1">
    <li>・見た目は <code class="mono text-sm bg-slate-100 px-1.5 py-0.5 rounded">text-[24px] font-bold</code> 前後</li>
    <li>・<code class="mono text-sm">placeholder="記事タイトル"</code>（未入力時の薄いガイド）</li>
    <li>・<kbd class="px-1 bg-slate-100 rounded text-sm">Enter</kbd> で本文（マークダウン）側へフォーカスが移ります</li>
  </ul>
  <div class="flex-1 min-h-0 border-2 border-slate-200 rounded-2xl px-5 py-4 bg-white max-w-xl shadow-md flex flex-col justify-start">
    <textarea readonly rows="2" class="w-full text-[32px] font-bold text-[var(--neutral-900)] leading-[1.35] border-0 resize-none bg-transparent placeholder:text-[var(--neutral-300)]" style="outline:none" placeholder="記事タイトル"></textarea>
    <p class="text-xs text-slate-500 mt-3 leading-snug"><code class="mono text-[11px]">note-editor-textarea … text-[24px] sm:text-[26px] font-bold …</code></p>
  </div>
</div>
'''))

# 12 Markdown tab
slides_html.append(sec(12, "エディタ", "マークダウンタブと本文", "モノスペース・行頭の「＋」でブロック追加", '''
<div class="grid grid-cols-2 gap-6 text-base w-full auto-rows-auto">
  <div class="rounded-2xl border border-slate-200 px-4 py-3 bg-slate-50 flex flex-col">
    <p class="font-bold mb-2 text-lg text-slate-800">タブ</p>
    <p class="text-slate-700 leading-relaxed">アクティブなタブは下線 <code class="mono text-sm">border-[var(--green-600)]</code>。もう一方はグレー文字です。</p>
    <p class="mt-4 font-bold text-lg text-slate-800">本文エリア</p>
    <p class="text-slate-700 leading-relaxed mt-2">プレースホルダー「マークダウンで記事を書いてください…」が表示されます。</p>
  </div>
  <div class="rounded-2xl border-2 border-slate-200 p-4 shadow-sm flex flex-col">
    <div class="flex border-b mb-3" style="border-color:var(--neutral-200)">
      <span class="px-4 py-2 text-base font-semibold border-b-2" style="border-color:var(--green-600)">マークダウン</span>
      <span class="px-4 py-2 text-base text-[var(--neutral-400)]">HTMLプレビュー</span>
    </div>
    <div class="flex gap-3 items-start mt-1">
      <div class="w-9 text-center text-[var(--neutral-300)] text-2xl leading-none pt-1">⊕</div>
      <pre class="mono text-base text-slate-700 leading-relaxed">## レース概要
天候に恵まれました。</pre>
    </div>
  </div>
</div>
'''))

# 13 Format buttons
slides_html.append(sec(13, "エディタ", "サイドバーの書式ボタン", "ボタン一覧は左の「エディタのガイド」内", '''
<div class="grid grid-cols-2 gap-6 w-full auto-rows-auto">
  <div class="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 text-lg text-slate-800 leading-relaxed flex flex-col">
    <p class="font-bold text-slate-700 mb-3 text-lg">対応アクション（抜粋）</p>
    <p>＋追加 / H2 / H3 / <strong>B</strong> / <span class="line-through">S</span> / ❝ / 箇条書き / 番号 / リンク / アップロード / &lt;&gt; / 区切り線</p>
    <p class="mt-4 text-sm text-slate-600">各ボタンにマウスを乗せると、緑系のハイライト（<code class="mono text-sm">green-50 / green-700</code>）で反応が分かります。</p>
  </div>
  <div class="rounded-2xl border-2 border-slate-200 px-4 py-3 shadow-sm flex flex-col">
    <p class="text-base font-bold text-slate-500 mb-3">ショートカット（画面の表記どおり）</p>
    <div class="space-y-3 text-lg">
      <div class="flex justify-between border-b border-slate-100 py-2"><span>元に戻す</span><span><kbd class="px-2 py-0.5 bg-slate-100 rounded text-sm">⌘Z</kbd></span></div>
      <div class="flex justify-between border-b border-slate-100 py-2"><span>やり直し</span><span><kbd class="px-2 py-0.5 bg-slate-100 rounded text-sm">⌘Y</kbd></span></div>
      <div class="flex justify-between py-2"><span>下書き保存</span><span><kbd class="px-2 py-0.5 bg-slate-100 rounded text-sm">⌘S</kbd></span></div>
    </div>
  </div>
</div>
'''))

# 14 Add block menu
ADD_MENU = '''
<div class="relative inline-block text-[11px]">
  <div class="bg-white border rounded-lg py-1 w-52" style="border-color:var(--neutral-200);box-shadow:var(--shadow-lg)">
    <div class="flex items-center gap-3 w-full px-4 py-2.5 text-[13px] text-[var(--neutral-700)] hover:bg-[var(--green-50)] hover:text-[var(--green-700)] transition-colors"><span class="w-6 text-center text-[12px] font-medium text-[var(--neutral-400)]">H2</span>見出し2</div>
    <div class="flex items-center gap-3 w-full px-4 py-2.5 text-[13px] text-[var(--neutral-700)] hover:bg-[var(--green-50)] hover:text-[var(--green-700)] transition-colors"><span class="w-6 text-center text-[12px] font-medium text-[var(--neutral-400)]">H3</span>見出し3</div>
    <div class="flex items-center gap-3 w-full px-4 py-2.5 text-[13px] text-[var(--neutral-700)] hover:bg-[var(--green-50)] hover:text-[var(--green-700)] transition-colors"><span class="w-6 text-center">🖼</span>画像</div>
    <div class="flex items-center gap-3 w-full px-4 py-2.5 text-[13px] text-[var(--neutral-700)] hover:bg-[var(--green-50)] hover:text-[var(--green-700)] transition-colors"><span class="w-6 text-center">❝</span>引用</div>
    <div class="flex items-center gap-3 w-full px-4 py-2.5 text-[13px] text-[var(--neutral-700)] hover:bg-[var(--green-50)] hover:text-[var(--green-700)] transition-colors"><span class="w-6 text-center font-medium text-[var(--neutral-400)]">•</span>箇条書きリスト</div>
    <div class="flex items-center gap-3 w-full px-4 py-2.5 text-[13px] text-[var(--neutral-700)] hover:bg-[var(--green-50)] hover:text-[var(--green-700)] transition-colors"><span class="w-6 text-center font-medium text-[var(--neutral-400)]">1.</span>番号付きリスト</div>
    <div class="flex items-center gap-3 w-full px-4 py-2.5 text-[13px] text-[var(--neutral-700)] hover:bg-[var(--green-50)] hover:text-[var(--green-700)] transition-colors"><span class="w-6 text-center font-mono text-[11px] text-[var(--neutral-400)]">&lt;/&gt;</span>コードブロック</div>
    <div class="flex items-center gap-3 w-full px-4 py-2.5 text-[13px] text-[var(--neutral-700)] hover:bg-[var(--green-50)] hover:text-[var(--green-700)] transition-colors"><span class="w-6 text-center text-[var(--neutral-400)]">—</span>区切り線</div>
  </div>
</div>
'''
slides_html.append(sec(14, "エディタ", "「＋追加」ブロックメニュー", "行の左・またはサイドバーの「追加」から同様のブロックを挿入", f'''
<div class="flex gap-8 flex-1 min-h-0 items-stretch">
  <ul class="flex-1 min-h-0 text-lg text-slate-800 space-y-4 flex flex-col justify-start pt-1 leading-relaxed">
    <li>・<strong>見出し2/3・画像・引用・リスト・コード・区切り線</strong> などを一発挿入</li>
    <li>・本文左の ⊕ ボタンでも開く（デスクトップ）</li>
  </ul>
  <div class="flex-1 min-h-0 flex items-center justify-center scale-110">{ADD_MENU}</div>
</div>
'''))

# 15 HTML preview
slides_html.append(sec(15, "エディタ", "HTMLプレビュータブ", "Markdown を HTML に変換した結果を記事レイアウトで確認", '''
<div class="grid grid-cols-2 gap-6 w-full auto-rows-auto text-base">
  <div class="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 text-slate-800 flex flex-col leading-relaxed">
    <p class="font-bold text-lg mb-3">目的</p>
    <p>公開ページに近い見え方で段落・見出し・リストをチェックします。タブ名は <strong>HTMLプレビュー</strong>（英語の Markdown 表記ではありません）。</p>
  </div>
  <div class="rounded-2xl border-2 overflow-hidden flex flex-col shadow-sm" style="border-color:var(--neutral-200);background:var(--neutral-50)">
    <div class="px-4 py-2 border-b text-sm font-bold bg-white" style="border-color:var(--neutral-200)">プレビュー記事枠</div>
    <div class="px-4 py-3 flex flex-col">
      <h3 class="text-xl font-bold">プレビュー見出し</h3>
      <p class="text-slate-600 mt-3 leading-relaxed text-lg">変換後の本文がここに表示されます。</p>
    </div>
  </div>
</div>
'''))

CLOSE_ICON = '''<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="4" y1="4" x2="12" y2="12"/><line x1="12" y1="4" x2="4" y2="12"/></svg>'''

# 16 SettingsModal.tsx 相当
slides_html.append(sec(16, "エディタ", "記事の設定モーダル（⋯）", "SettingsModal と同一レイアウトの静的モック", f'''
<div class="flex gap-5 flex-1 min-h-0 items-stretch">
  <ul class="w-[200px] shrink-0 text-sm text-slate-700 space-y-2 leading-snug self-start pt-1">
    <li>・<code class="mono text-xs">z-[60] bg-black/30 backdrop-blur-sm</code></li>
    <li>・<code class="mono text-xs">max-w-md rounded-xl</code> ＋ <code class="mono text-xs">shadow-xl</code></li>
    <li>・閉じるは <code class="mono text-xs">CloseIcon</code>（下に別途「保存」ボタンはない）</li>
  </ul>
  <div class="flex-1 min-h-0 flex justify-center items-center">
    <div class="w-full max-w-lg rounded-xl overflow-hidden mx-2 bg-white scale-105" style="box-shadow:var(--shadow-xl)">
      <div class="flex items-center justify-between px-6 py-4 border-b border-[var(--neutral-100)]">
        <h2 class="text-[15px] font-semibold text-[var(--neutral-900)]">記事の設定</h2>
        <button type="button" class="text-[var(--neutral-400)] hover:text-[var(--neutral-600)] transition-colors" style="line-height:0">{CLOSE_ICON}</button>
      </div>
      <div class="px-6 py-5 space-y-5 text-[13px]">
        <div>
          <label class="block font-medium text-[var(--neutral-700)] mb-1.5">Slug</label>
          <input readonly class="w-full px-3 py-2 text-sm border border-[var(--neutral-200)] rounded-lg bg-white text-[var(--neutral-900)] mono" value="my-article-slug"/>
          <p class="mt-1 text-[11px] text-[var(--neutral-400)]">英数字とハイフンのみ</p>
        </div>
        <div>
          <label class="block font-medium text-[var(--neutral-700)] mb-1.5">日付</label>
          <input readonly type="text" class="w-full px-3 py-2 text-sm border border-[var(--neutral-200)] rounded-lg bg-white text-[var(--neutral-900)]" value="2026-03-20"/>
        </div>
        <div>
          <label class="block font-medium text-[var(--neutral-700)] mb-1.5">抜粋</label>
          <textarea readonly rows="3" class="w-full px-3 py-2 text-sm border border-[var(--neutral-200)] rounded-lg bg-white text-[var(--neutral-900)] resize-none">概要…</textarea>
        </div>
        <div class="pt-4 border-t border-[var(--neutral-100)]">
          <button type="button" class="text-[13px] text-[var(--red-500)] hover:text-[var(--red-600)] transition-colors bg-transparent border-0 p-0 cursor-default">この記事を削除する</button>
        </div>
      </div>
    </div>
  </div>
</div>
'''))

# 17 Slug rules merged
slides_html.append(sec(17, "エディタ", "Slug・日付・抜粋のルール", "サーバー側バリデーションと入力コンポーネントに基づく", '''
<div class="grid grid-cols-2 gap-6 w-full auto-rows-auto text-base">
  <div class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 space-y-3 flex flex-col">
    <p class="font-bold text-slate-700 text-lg">タイトル</p>
    <ul class="text-slate-800 space-y-2 list-disc list-inside leading-relaxed">
      <li>管理画面・記事ページの見出しに使われる（日本語可）</li>
      <li>長さは <code class="mono text-sm">config.validation.title</code> の最小／最大に従う</li>
    </ul>
    <p class="font-bold text-slate-700 text-lg pt-2">Slug</p>
    <ul class="text-slate-800 space-y-2 list-disc list-inside leading-relaxed">
      <li><code class="mono bg-white px-1 rounded">pattern="[a-z0-9-]+"</code> 英小文字・数字・ハイフン</li>
      <li>URL <code class="mono">/posts/スラッグ</code> に直結・一意に</li>
    </ul>
  </div>
  <div class="rounded-2xl border border-slate-200 bg-white px-4 py-3 space-y-3 flex flex-col">
    <p class="font-bold text-slate-700 text-lg">日付・抜粋</p>
    <ul class="text-slate-800 space-y-3 leading-relaxed">
      <li>・日付 … <code class="mono text-sm">type="date"</code> 一覧の並び・表示に使用</li>
      <li>・抜粋 … 管理一覧の説明文・未設定なら非表示</li>
    </ul>
    <p class="mono text-sm bg-slate-100 p-4 rounded-xl mt-2 text-slate-700">例: fukuoka-marathon-2026-report</p>
  </div>
</div>
'''))

# 18–25 Markdown (compact but complete)
slides_html.append(sec(18, "Markdown", "Markdown とは？", "エディタはマークダウン文字列を扱う（変換は実装依存）", '''
<div class="flex gap-4 flex-1 min-h-0 items-start">
  <div class="flex-1 min-w-0 rounded-2xl bg-amber-50 border border-amber-200 px-3 py-3 text-base text-slate-800 leading-relaxed flex flex-col">
    この章の記法例は<strong>一般的な Markdown の説明</strong>です。実際の見え方は <code class="mono text-sm">lib/markdown</code>（<code class="mono text-sm">markdownToHtml</code>）のパーサ仕様に依存します。
  </div>
  <div class="flex-1 min-w-0 rounded-2xl bg-slate-50 border border-slate-200 px-3 py-3 text-base text-slate-800 flex flex-col">
    <ul class="space-y-3 list-disc list-inside leading-relaxed">
      <li>プレーンテキストに記号で構造を付ける記法の一族</li>
      <li>本アプリでは保存時・プレビュー時に HTML 生成処理が走る</li>
    </ul>
  </div>
  <div class="flex-1 min-w-0 rounded-2xl border-2 border-slate-200 overflow-hidden grid grid-cols-2 divide-x divide-slate-200 text-sm">
    <div class="p-3 flex flex-col"><span class="font-bold text-slate-500 mb-2">入力</span><pre class="mono text-slate-800 whitespace-pre-wrap leading-relaxed text-sm">## 見出し
**太字** と *斜体*
- 項目</pre></div>
    <div class="p-4 flex flex-col"><span class="font-bold text-slate-500 mb-2">表示イメージ</span>
      <p class="text-xl font-bold">見出し</p>
      <p class="mt-2 text-base"><strong>太字</strong> と <em>斜体</em></p>
      <ul class="list-disc list-inside mt-3 text-base"><li>項目</li></ul>
    </div>
  </div>
</div>
'''))

slides_html.append(sec(19, "Markdown", "見出し（#）", "一般的な記法（解釈はパーサ次第）", '''
<div class="flex flex-col flex-1 min-h-0 gap-4">
  <div class="grid grid-cols-2 gap-6 w-full auto-rows-auto text-base">
    <div class="rounded-2xl bg-slate-50 border-2 border-slate-200 px-4 py-3 flex items-start"><pre class="mono text-slate-800 text-lg leading-relaxed w-full"># H1
## H2
### H3</pre></div>
    <div class="rounded-2xl border-2 border-slate-200 px-4 py-3 space-y-3 flex flex-col">
      <p class="text-4xl font-bold">H1</p>
      <p class="text-3xl font-bold">H2</p>
      <p class="text-2xl font-semibold">H3</p>
    </div>
  </div>
  <p class="flex-shrink-0 text-base text-amber-900 bg-amber-50 border-l-4 border-amber-400 pl-4 py-3 rounded-r-xl leading-relaxed">多くの Markdown 実装では <code class="mono text-sm">#</code> の直後に半角スペースが必要です（<code class="mono text-sm">#見出し</code> は見出しにならないことが多い）。</p>
</div>
'''))

slides_html.append(sec(20, "Markdown", "段落と改行", "空行で段落。行末スペース2つで改行", '''
<div class="grid grid-cols-2 gap-6 w-full auto-rows-auto text-base">
  <div class="border-2 rounded-2xl px-4 py-3 flex flex-col"><p class="text-slate-600 font-bold mb-2 text-lg">段落</p><pre class="mono text-slate-800 text-lg leading-relaxed">一行目

二行目</pre></div>
  <div class="border-2 rounded-2xl px-4 py-3 flex flex-col"><p class="text-slate-600 font-bold mb-2 text-lg">改行</p><pre class="mono text-slate-800 text-lg leading-relaxed">1行目··
2行目</pre><p class="text-slate-500 text-sm mt-2">· = 半角スペース</p></div>
</div>
'''))

slides_html.append(sec(21, "Markdown", "テキスト装飾", "よく使われる記法の例（解釈はパーサ次第）", '''
<div class="flex flex-col flex-1 min-h-0 gap-4">
  <p class="flex-shrink-0 text-base text-slate-600 leading-relaxed">取り消し線や斜体が最終 HTML に出るかは、利用している Markdown 実装のオプション次第です。</p>
  <div class="grid grid-cols-2 gap-5 w-full auto-rows-auto text-lg">
    <div class="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 flex flex-col gap-1"><code class="mono bg-white px-2 py-1 rounded text-base">**太字**</code> <span class="text-slate-500">→</span> <strong class="text-xl">太字</strong></div>
    <div class="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 flex flex-col gap-1"><code class="mono bg-white px-2 py-1 rounded text-base">*斜体*</code> <span class="text-slate-500">→</span> <em class="text-xl">斜体</em></div>
    <div class="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 flex flex-col gap-1"><code class="mono bg-white px-2 py-1 rounded text-base">~~取消~~</code> <span class="text-slate-500">→</span> <s class="text-xl">取消</s></div>
    <div class="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 flex flex-col gap-1"><code class="mono bg-white px-2 py-1 rounded text-base">`code`</code> <span class="text-slate-500">→</span> <code class="mono bg-slate-100 border px-2 py-1 rounded text-base">code</code></div>
  </div>
</div>
'''))

slides_html.append(sec(22, "Markdown", "リスト", "箇条書きと番号付き", '''
<div class="flex flex-col flex-1 min-h-0 gap-4">
  <div class="grid grid-cols-2 gap-6 w-full auto-rows-auto text-base">
    <div class="border-2 rounded-2xl px-4 py-3 flex flex-col gap-2"><pre class="mono text-sm text-slate-800">- A
- B
  - nest</pre><ul class="list-disc list-inside text-lg"><li>A</li><li>B<ul class="ml-6 list-disc mt-1"><li>nest</li></ul></li></ul></div>
    <div class="border-2 rounded-2xl px-4 py-3 flex flex-col gap-2"><pre class="mono text-sm text-slate-800">1. 一
2. 二</pre><ol class="list-decimal list-inside text-lg"><li>一</li><li>二</li></ol></div>
  </div>
  <p class="flex-shrink-0 text-base text-amber-900 bg-amber-50 border-l-4 border-amber-400 pl-4 py-2 rounded-r-lg">-<strong>項目</strong> は NG（ハイフン直後にスペース）</p>
</div>
'''))

slides_html.append(sec(23, "Markdown", "リンクと画像", "[テキスト](URL) と ![alt](url)", '''
<div class="flex flex-col flex-1 min-h-0 justify-start gap-6 pt-2 text-lg">
  <div class="flex items-center gap-4 flex-wrap"><code class="mono bg-slate-100 px-3 py-2 rounded-xl text-base">[公式](https://…)</code><span class="text-slate-400">→</span><a href="#" class="text-blue-600 underline text-2xl font-medium">公式</a></div>
  <p class="text-slate-700 leading-relaxed text-xl">画像はサイドバーのアップロードから挿入すると Markdown が自動挿入されます。<code class="mono text-base bg-slate-100 px-2 py-1 rounded">![alt](url)</code></p>
</div>
'''))

slides_html.append(sec(24, "Markdown", "引用とコードブロック", "> と ```", '''
<div class="grid grid-cols-2 gap-6 w-full auto-rows-auto text-base">
  <div class="flex flex-col gap-3"><pre class="mono bg-slate-50 px-3 py-2 rounded-xl text-sm leading-relaxed">&gt; 引用文</pre><blockquote class="border-l-4 border-slate-400 pl-3 text-slate-700 italic text-lg py-1">引用文</blockquote></div>
  <div class="flex flex-col gap-3"><pre class="mono bg-slate-50 px-3 py-2 rounded-xl text-sm leading-relaxed">```js
console.log(1)
```</pre><pre class="bg-slate-800 text-green-400 px-3 py-2 rounded-xl text-sm font-mono">console.log(1)</pre></div>
</div>
'''))

slides_html.append(sec(25, "Markdown", "表とよくある間違い", "パイプ記法＋ハマりどころ", '''
<div class="grid grid-cols-2 gap-6 w-full auto-rows-auto text-base">
  <div class="border-2 rounded-2xl px-4 py-3 overflow-auto flex flex-col">
    <pre class="mono text-slate-800 whitespace-pre text-sm leading-relaxed">|a|b|
|:-|--|
|1|2|</pre>
    <table class="w-full border-collapse mt-4 text-base"><tr class="bg-slate-100"><th class="border px-3 py-2">a</th><th class="border px-3 py-2">b</th></tr><tr><td class="border px-3 py-2">1</td><td class="border px-3 py-2">2</td></tr></table>
  </div>
  <div class="border-2 rounded-2xl px-4 py-3 bg-red-50/60 flex flex-col">
    <p class="font-bold text-red-700 mb-2 text-lg">よくある NG</p>
    <ul class="list-disc list-inside text-slate-800 space-y-3 text-lg leading-relaxed">
      <li><code class="mono bg-red-100 px-1 rounded">#見出し</code></li>
      <li><code class="mono bg-red-100 px-1 rounded">**あ*</code> 記号の数が違う</li>
      <li>全角 <code class="mono">＊＊</code> や全角スペース</li>
    </ul>
  </div>
</div>
'''))

# 26 Save vs publish
slides_html.append(sec(26, "保存・公開", "下書き保存と公開の違い", "hidden input published と UI の対応（NoteStyleEditor）", '''
<div class="flex flex-col flex-1 min-h-0 gap-5">
  <div class="grid grid-cols-2 gap-6 w-full auto-rows-auto text-base">
    <div class="rounded-2xl border-2 border-slate-200 px-4 py-3 flex flex-col">
      <button type="button" class="px-5 py-2 text-base font-medium border-2 rounded-full mb-3 w-fit" style="border-color:var(--neutral-300);color:var(--neutral-600)">保存</button>
      <p class="text-slate-800 leading-relaxed text-lg">フォームの <code class="mono text-sm">published</code> hidden が <code class="mono text-sm">false</code> のとき下書き。<code class="mono text-sm">StatusBadge</code> は neutral 系＋灰点。</p>
    </div>
    <div class="rounded-2xl border-2 border-emerald-200 bg-emerald-50/40 px-4 py-3 flex flex-col">
      <button type="button" class="px-5 py-2 text-base font-medium rounded-full text-white mb-3 w-fit" style="background:var(--green-600)">公開する</button>
      <p class="text-slate-800 leading-relaxed text-lg"><code class="mono text-sm">true</code> のとき緑バッジ「公開中」。モーダル確認後にトグル。公開中は主ボタンが <strong>下書きに戻す</strong>（枠線スタイル）に切り替わります。</p>
    </div>
  </div>
  <p class="flex-shrink-0 text-base text-slate-600 text-center leading-relaxed"><code class="mono text-sm">⌘</code> または <code class="mono text-sm">Ctrl</code> + <code class="mono text-sm">S</code> で <code class="mono text-sm">form.requestSubmit()</code>（<code class="mono text-sm">NoteStyleEditor</code> の keydown）</p>
</div>
'''))

# 27 Publish modal
slides_html.append(sec(27, "保存・公開", "公開・下書き戻しの確認モーダル", "PublishModal.tsx の文言・ボタン色", f'''
<div class="flex justify-center items-stretch gap-8 flex-1 min-h-0 min-w-0 py-1">
  <div class="flex-1 flex flex-col max-w-lg w-full">
  <div class="rounded-2xl bg-white border-2 max-w-lg w-full overflow-hidden mx-auto flex flex-col" style="border-color:var(--neutral-200);box-shadow:var(--shadow-xl)">
    <div class="flex justify-between items-center px-6 py-4 border-b border-[var(--neutral-100)]">
      <h2 class="text-lg font-semibold text-[var(--neutral-900)]">記事を公開</h2>
      <button type="button" class="text-[var(--neutral-400)] hover:text-[var(--neutral-600)] transition-colors" style="line-height:0">{CLOSE_ICON}</button>
    </div>
    <div class="px-6 py-4 text-base text-[var(--neutral-600)] leading-relaxed">この記事を公開します。一般公開リストに表示されるようになります。</div>
    <div class="flex gap-3 justify-end px-6 py-5 border-t border-[var(--neutral-100)]">
      <button type="button" class="text-base text-[var(--neutral-600)] hover:text-[var(--neutral-800)] transition-colors px-2 bg-transparent border-0">キャンセル</button>
      <button type="button" class="px-6 py-2.5 text-base rounded-lg transition-colors font-medium text-white bg-[var(--green-600)] hover:bg-[var(--green-700)]">公開する</button>
    </div>
  </div>
  </div>
  <div class="flex-1 flex flex-col max-w-lg w-full">
  <div class="rounded-2xl bg-white border-2 max-w-lg w-full overflow-hidden mx-auto flex flex-col" style="border-color:var(--neutral-200);box-shadow:var(--shadow-xl)">
    <div class="flex justify-between items-center px-6 py-4 border-b border-[var(--neutral-100)]">
      <h2 class="text-lg font-semibold text-[var(--neutral-900)]">下書きに戻す</h2>
      <button type="button" class="text-[var(--neutral-400)] hover:text-[var(--neutral-600)] transition-colors" style="line-height:0">{CLOSE_ICON}</button>
    </div>
    <div class="px-6 py-4 text-base text-[var(--neutral-600)] leading-relaxed">この記事を下書きに戻します。一般公開リストから非表示になります。</div>
    <div class="flex gap-3 justify-end px-6 py-5 border-t border-[var(--neutral-100)]">
      <button type="button" class="text-base text-[var(--neutral-600)] hover:text-[var(--neutral-800)] transition-colors px-2 bg-transparent border-0">キャンセル</button>
      <button type="button" class="px-6 py-2.5 text-base rounded-lg transition-colors font-medium text-white bg-[var(--neutral-700)] hover:bg-[var(--neutral-800)]">下書きに戻す</button>
    </div>
  </div>
  </div>
</div>
'''))

# 28 Summary
slides_html.append(sec(28, "まとめ", "運用の流れおさらい", "一人で記事を出すまでの最短ルート", '''
<div class="flex flex-col flex-1 min-h-0 gap-4 justify-start pt-1">
  <div class="grid grid-cols-5 gap-3 w-full auto-rows-auto text-slate-800 text-base">
    <div class="rounded-2xl bg-blue-50 border-2 border-blue-100 py-3 px-2 text-center flex flex-col"><span class="font-bold text-blue-700 block mb-1 text-xl">1</span><span class="font-semibold">ログイン</span></div>
    <div class="rounded-2xl bg-blue-50 border-2 border-blue-100 py-3 px-2 text-center flex flex-col"><span class="font-bold text-blue-700 block mb-1 text-xl">2</span><span class="font-semibold">管理画面</span></div>
    <div class="rounded-2xl bg-blue-50 border-2 border-blue-100 py-3 px-2 text-center flex flex-col"><span class="font-bold text-blue-700 block mb-1 text-xl">3</span><span class="font-semibold">エディタで執筆</span></div>
    <div class="rounded-2xl bg-blue-50 border-2 border-blue-100 py-3 px-2 text-center flex flex-col"><span class="font-bold text-blue-700 block mb-1 text-xl">4</span><span class="font-semibold">⋯ で設定</span></div>
    <div class="rounded-2xl bg-emerald-50 border-2 border-emerald-200 py-3 px-2 text-center flex flex-col"><span class="font-bold text-emerald-800 block mb-1 text-xl">5</span><span class="font-semibold">保存→公開</span></div>
  </div>
  <p class="flex-shrink-0 text-center text-base text-slate-600 leading-relaxed">画面仕様は <code class="mono text-sm">home-page</code> の該当コンポーネントに準拠。インフラやデプロイが異なる場合は保存先などが変わり得ます。</p>
</div>
'''))

OUT.write_text(HEAD + "\n".join(slides_html) + TAIL, encoding="utf-8")
print("Wrote", OUT, "slides:", len(slides_html))
