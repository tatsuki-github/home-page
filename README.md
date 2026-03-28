# 福岡ランナーズ基地

WordPress風の記事投稿サイト。Next.js 16とMarkdownファイルを使用したシンプルで変更に強い設計のブログシステムです。

## サービス設計

### コアペルソナ（誰に）
走りたい気持ちはあるが、やり方も続け方も分からないランナー

### 提供価値（何を）
迷わず走れて、無理なく楽しく続けられる状態をつくること

### コンセプト（どういうスタンスで）
シンプルで迷わず実行でき、自然と続くランニング

### コンテンツ方針（どう届けるか）
- 情報を詰め込みすぎず、次のアクションが明確になる設計
- 初心者が「何をすればいいか」迷わず動ける導線

### ゴール
迷わず楽しく走る習慣が身についている

## 特徴

- **Markdownベース**: 記事はMarkdownファイルとして管理
- **管理画面**: 認証機能付きの管理画面で記事の作成・編集・削除が可能
- **レスポンシブデザイン**: モバイルファーストのデザイン
- **シンプルな設計**: 共通コンポーネント、カスタムフック、設定ファイルによる保守性の高いアーキテクチャ

## 技術スタック

- **フレームワーク**: Next.js 16.1.1 (App Router)
- **言語**: TypeScript
- **スタイリング**: Tailwind CSS v4
- **認証**: NextAuth.js v5 (Auth.js)
- **Markdown処理**: gray-matter, remark
- **日付処理**: date-fns

## ディレクトリ構造

```
home-page/
├── app/                    # Next.js App Router
│   ├── actions/           # Server Actions
│   ├── admin/             # 管理画面（認証保護）
│   ├── api/               # API Routes
│   ├── login/             # ログインページ
│   ├── posts/             # 記事詳細ページ
│   └── page.tsx           # ホームページ（記事一覧）
├── components/            # Reactコンポーネント
│   ├── admin/             # 管理画面コンポーネント
│   ├── auth/              # 認証関連コンポーネント
│   ├── layout/            # レイアウトコンポーネント（ヘッダー、ナビゲーション）
│   └── ui/                # 共通UIコンポーネント（Button, FormField, ErrorMessage等）
├── content/               # Markdownファイル（記事データ）
│   └── posts/
├── hooks/                 # カスタムフック
│   ├── useMobileMenu.ts   # モバイルメニュー管理
│   ├── useHeaderHeight.ts # ヘッダー高さ取得
│   └── useLockBodyScroll.ts # スクロールロック
├── lib/                   # ライブラリ・ユーティリティ
│   ├── auth/              # 認証設定
│   ├── config/            # 共通設定（ナビゲーション、UI）
│   ├── posts/             # 記事関連（repository, storage）
│   ├── utils/             # ユーティリティ関数（date, cn）
│   ├── config.ts          # アプリケーション設定
│   ├── errors.ts          # カスタムエラー
│   └── markdown.ts        # Markdown処理
├── types/                 # TypeScript型定義
│   ├── auth.ts
│   ├── navigation.ts
│   ├── post.ts
│   └── ui.ts
└── middleware.ts          # Next.js Middleware（認証保護）
```

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.local`ファイルを作成し、以下の環境変数を設定してください：

```env
AUTH_SECRET=your-secret-key-here
```

`AUTH_SECRET`は以下のコマンドで生成できます：

```bash
openssl rand -base64 32
```

### 3. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いてください。

## 使用方法

### 記事の作成

1. 管理画面（`/admin`）にアクセス
2. ログイン（デフォルトの認証情報は`lib/auth/config.ts`を参照）
3. 「新規作成」ボタンをクリック
4. 記事のタイトル、Slug、日付、抜粋、本文（Markdown）を入力
5. 「作成」ボタンをクリック

### 記事の編集・削除

1. 管理画面で記事一覧を表示
2. 編集したい記事の「編集」ボタンをクリック
3. 内容を変更して「更新」ボタンをクリック
4. 削除する場合は「削除」ボタンをクリック（確認ダイアログが表示されます）

### 記事の表示

- ホームページ（`/`）で記事一覧を表示
- 各記事をクリックすると詳細ページ（`/posts/[slug]`）に遷移

## アーキテクチャ

### 設計原則

- **関心の分離**: ロジックとUIを分離（カスタムフックとコンポーネント）
- **DRY原則**: 共通コンポーネントとユーティリティ関数によるコード重複の削減
- **設定の外部化**: ナビゲーションアイテムやUI設定を設定ファイルに集約
- **型安全性**: TypeScriptによる型定義の一元管理

### 主要なコンポーネント

#### 共通UIコンポーネント

- **Button**: プライマリ、セカンダリ、危険アクションなどのバリアント対応
- **FormField**: フォームフィールドの共通化（label、input、エラー表示）
- **ErrorMessage**: エラーメッセージ表示の統一

#### レイアウトコンポーネント

- **Header**: サイトヘッダー（ロゴ、ナビゲーション、認証セクション）
- **Navigation**: デスクトップナビゲーション
- **MobileMenu**: モバイルメニュー（ハンバーガーメニュー）
- **AuthSection**: 認証状態に応じた表示（ログイン/ログアウト）

#### カスタムフック

- **useMobileMenu**: モバイルメニューの開閉状態管理、ESCキー処理、パス変更時の自動クローズ
- **useHeaderHeight**: ヘッダーの高さを動的に取得（リサイズ対応）
- **useLockBodyScroll**: メニュー開閉時のボディスクロール無効化

### データフロー

```
Markdownファイル (content/posts/*.md)
    ↓
lib/posts/repository.ts (読み取り)
    ↓
Server Components (app/page.tsx, app/posts/[slug]/page.tsx)
    ↓
UI Components (PostCard, etc.)
```

```
Server Actions (app/actions/posts.ts)
    ↓
lib/posts/storage.ts (書き込み)
    ↓
Markdownファイル (content/posts/*.md)
```

### 認証フロー

1. ユーザーが`/admin`にアクセス
2. `middleware.ts`が認証状態をチェック
3. 未認証の場合は`/login`にリダイレクト
4. ログイン後、元のページにリダイレクト
5. 認証済みの場合は管理画面を表示

## ビルドとデプロイ

### ビルド

```bash
npm run build
```

### 本番環境での起動

```bash
npm start
```

### Vercelへのデプロイ

このプロジェクトはVercelに最適化されています。GitHubリポジトリにプッシュするだけで自動デプロイされます。

## カスタマイズ

### ナビゲーションアイテムの追加

`lib/config/navigation.ts`の`NAV_ITEMS`を編集してください。

### UI設定の変更

`lib/config/ui.ts`でz-index値、アニメーション時間、共通スタイルを変更できます。

### 認証情報の変更

`lib/auth/config.ts`で認証設定を変更できます。デフォルトの認証情報は開発環境用です。本番環境では環境変数を使用してください。

## ライセンス

このプロジェクトはプライベートプロジェクトです。
