# TypeScript 実装ガイド（Phase 5 詳細リファレンス）

implementation-flow Phase 5 で適用する TypeScript コーディング規約と型設計パターンの詳細。
Effective TypeScript 83 項目のうち、implementation-flow で特に重要なものを抽出。

---

## 型設計パターン

### タグ付きユニオン（Discriminated Union）

不正な状態を型レベルで排除する最重要パターン。

**❌ Bad — boolean フラグで状態管理**

```typescript
interface ApiState {
  isLoading: boolean;
  error: Error | null;
  data: User[] | null;
}
// isLoading=true かつ data=User[] が表現可能 → 不正状態
```

**✅ Good — タグ付きユニオンで有効な状態のみ表現**

```typescript
type ApiState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'success'; data: User[] };
```

### ブランド型（Branded Types）

プリミティブ型の意味を区別し、誤った代入を型レベルで防止する。

```typescript
type UserId = string & { readonly __brand: unique symbol };
type OrderId = string & { readonly __brand: unique symbol };

function createUserId(raw: string): UserId {
  // バリデーション
  return raw as UserId;
}

// UserId を OrderId に渡すとコンパイルエラー
function getOrder(orderId: OrderId): Order { ... }
getOrder(createUserId("u-123")); // ← 型エラー ✅
```

### never 型による網羅性チェック

switch 文で全ケースを処理していることをコンパイル時に保証する。

```typescript
function assertNever(x: never): never {
  throw new Error(`Unexpected value: ${x}`);
}

function handleState(state: ApiState): string {
  switch (state.status) {
    case 'idle': return '待機中';
    case 'loading': return '読み込み中';
    case 'error': return `エラー: ${state.error.message}`;
    case 'success': return `${state.data.length} 件`;
    default: return assertNever(state);
    // ↑ 新しい status を追加したのに case を書き忘れるとコンパイルエラー
  }
}
```

---

## コーディング規約

| ルール | 理由 | 代替 |
|:-------|:-----|:-----|
| `any` 禁止 | 型安全性の喪失 | `unknown` + 型ガード |
| `enum` 禁止 | Tree-shaking 不可、型推論が弱い | 文字列リテラルユニオン |
| `as` 型アサーション最小化 | 型安全性をバイパスする | 型ガード関数で絞り込み |
| パブリック API に戻り値型明示 | 意図しない型変更を防止 | 関数シグネチャに `: ReturnType` |
| `interface` vs `type` | `interface` は拡張用、`type` はユニオン用 | 用途で使い分け |
| `readonly` 活用 | 不変性保証 | オブジェクト・配列に `readonly` / `ReadonlyArray` |
| `null` vs `undefined` | API 境界は `null`、内部は `undefined` | 一貫した使い分け |

### enum の代替パターン

```typescript
// ❌ Bad
enum Status { Active = 'active', Inactive = 'inactive' }

// ✅ Good
const STATUS = {
  Active: 'active',
  Inactive: 'inactive',
} as const;
type Status = typeof STATUS[keyof typeof STATUS];
// → type Status = 'active' | 'inactive'
```

---

## 実装順序の詳細

以下の順序で実装することで、依存関係エラーを最小化し、型推論を最大限活用する。

```
1. types/         — 全ドメイン型、タグ付きユニオン、ブランド型
2. constants/     — マジックナンバー排除、設定値
3. utils/         — 純粋関数ユーティリティ（型ガード、変換関数）
4. services/      — API クライアント、DTO 変換
5. hooks/         — カスタムフック（状態管理、副作用）
6. components/    — Presentational（Pure UI）→ Container（Hook接続）
7. pages/         — ページコンポーネント（ルーティング）
8. styles/        — CSS → CSS Modules / Tailwind 統合
9. index.ts       — Public API の Re-export（バレルファイル）
```

**注意**: バレルファイル（index.ts）は公開 API のみ Re-export する。内部実装はエクスポートしない。

---

## CSS 実装ルール

### デザイントークンの CSS 変数化

```css
:root {
  /* Phase 4 のデザイン仕様から転写 */
  --color-primary-500: #3b82f6;
  --color-neutral-100: #f3f4f6;
  --color-neutral-900: #111827;
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  --font-size-body: clamp(0.875rem, 0.8rem + 0.25vw, 1rem);
}
```

### フルード設計

```css
.container {
  width: clamp(320px, 90vw, 1200px);
  padding: clamp(var(--spacing-sm), 3vw, var(--spacing-xl));
  font-size: clamp(0.875rem, 0.8rem + 0.25vw, 1rem);
}
```

### アクセシビリティ対応

```css
@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-neutral-100: #1f2937;
    --color-neutral-900: #f9fafb;
  }
}
```

---

## コンポーネント実装パターン

### Presentational コンポーネント

```typescript
type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps {
  readonly variant: ButtonVariant;
  readonly label: string;
  readonly onClick: () => void;
  readonly disabled?: boolean;
}

export function Button({ variant, label, onClick, disabled = false }: ButtonProps): JSX.Element {
  return (
    <button
      className={`btn btn--${variant}`}
      onClick={onClick}
      disabled={disabled}
      type="button"
    >
      {label}
    </button>
  );
}
```

### Container コンポーネント

```typescript
export function ProfileFormContainer(): JSX.Element {
  const { state, actions } = useProfileForm();

  switch (state.status) {
    case 'idle':
    case 'editing':
      return <ProfileForm data={state.data} onSubmit={actions.submit} />;
    case 'submitting':
      return <ProfileForm data={state.data} onSubmit={actions.submit} disabled />;
    case 'success':
      return <SuccessMessage message="保存しました" />;
    case 'error':
      return <ProfileForm data={state.data} onSubmit={actions.submit} error={state.error} />;
    default:
      return assertNever(state);
  }
}
```
