# React × TypeScript × Tailwind CSS スニペット集

> 設計原則: 『Effective TypeScript 第2版』+ 『Refactoring UI』に基づく再利用可能なコード集

---

## ディレクトリ構成

```
typescript/
├── ui/                     # React UI コンポーネント
│   ├── Alert.tsx           # インフォ/成功/警告/エラーの通知バナー
│   ├── Avatar.tsx          # ユーザーアバター（画像/イニシャル/グループ）
│   ├── Badge.tsx           # ステータス/カテゴリバッジ
│   ├── Button.tsx          # Primary/Secondary/Tertiary/Danger ボタン
│   ├── Card.tsx            # シャドウ/ボーダー/背景色カード
│   ├── Input.tsx           # テキスト入力（ラベル/ヒント/エラー表示）
│   ├── Modal.tsx           # ダイアログモーダル（ESC/背景クリックで閉じる）
│   ├── Select.tsx          # セレクトボックス
│   ├── Spinner.tsx         # ローディングスピナー + ページローダー
│   └── Toast.tsx           # トースト通知システム（Context + Hook）
│
└── utils/                  # TypeScript ユーティリティ
    ├── async-state.ts      # 非同期状態のタグ付きユニオン（AsyncState<T>）
    ├── brand.ts            # ブランド型（名目的型付け）
    ├── cn.ts               # Tailwind CSS クラス結合ユーティリティ
    ├── exhaustive.ts       # 網羅性チェック（assertUnreachable, match）
    ├── format.ts           # 日付/数値/文字列フォーマット
    ├── result.ts           # Result<T, E> 型（型安全なエラーハンドリング）
    ├── type-guards.ts      # カスタム型ガード関数
    └── hooks/
        ├── useAsync.ts         # 非同期処理 Hook（AsyncState ベース）
        ├── useDebounce.ts      # デバウンス Hook
        ├── useLocalStorage.ts  # 型安全な localStorage Hook
        ├── useMediaQuery.ts    # メディアクエリ Hook
        └── useToggle.ts        # ブール値トグル Hook
```

---

## UI コンポーネント

### Button

```tsx
import { Button } from "./ui/Button";

<Button variant="primary">送信</Button>
<Button variant="secondary" size="sm">キャンセル</Button>
<Button variant="danger" loading>削除中...</Button>
```

**バリエーション**: `primary` | `secondary` | `tertiary` | `danger`
**サイズ**: `sm` | `md` | `lg`

### Card

```tsx
import { Card } from "./ui/Card";

<Card variant="shadow" hover>
  <Card.Image src="/photo.jpg" alt="サムネイル" />
  <Card.Header category="技術" title="TypeScriptの型設計" />
  <Card.Body>タグ付きユニオンを使って...</Card.Body>
  <Card.Footer>
    <Button variant="primary" size="sm">読む</Button>
  </Card.Footer>
</Card>
```

### Input / Select

```tsx
import { Input } from "./ui/Input";
import { Select } from "./ui/Select";

<Input label="メール" type="email" error="無効なアドレスです" required />
<Select label="都道府県" options={prefectureOptions} placeholder="選択してください" />
```

### Alert

```tsx
import { Alert } from "./ui/Alert";

<Alert variant="success" title="保存完了" onClose={() => {}}>
  変更が保存されました。
</Alert>
```

### Modal

```tsx
import { Modal } from "./ui/Modal";

<Modal open={isOpen} onClose={close} title="確認">
  <Modal.Body>削除してもよいですか？</Modal.Body>
  <Modal.Footer>
    <Button variant="secondary" onClick={close}>キャンセル</Button>
    <Button variant="danger" onClick={handleDelete}>削除</Button>
  </Modal.Footer>
</Modal>
```

### Toast

```tsx
// main.tsx でラップ
<ToastProvider><App /></ToastProvider>

// コンポーネント内で使用
const { toast } = useToast();
toast({ variant: "success", title: "完了", message: "保存されました" });
```

---

## ユーティリティ

### AsyncState — 非同期状態の型安全な管理

```ts
import { AsyncState, matchAsyncState } from "./utils/async-state";

// React コンポーネント内
const [state, setState] = useState<AsyncState<User>>(AsyncState.idle());

return matchAsyncState(state, {
  idle:    () => <button onClick={fetch}>読み込む</button>,
  loading: () => <Spinner />,
  error:   (e) => <Alert variant="error">{e}</Alert>,
  success: (user) => <div>{user.name}</div>,
});
```

### useAsync Hook

```ts
const { state, execute } = useAsync(
  (signal) => fetch("/api/users", { signal }).then(r => r.json()),
  { immediate: true }
);
```

### Result<T, E> — 例外に依存しないエラーハンドリング

```ts
import { Result, isOk, tryCatchAsync } from "./utils/result";

const result = await tryCatchAsync(() => api.createUser(data));
if (isOk(result)) {
  console.log(result.value.id);
} else {
  showError(result.error);
}
```

### ブランド型 — ID の混同をコンパイル時に防ぐ

```ts
import { UserId, ItemId } from "./utils/brand";

function getUser(id: UserId) { ... }

const userId = UserId("u-123");
const itemId = ItemId("i-456");
getUser(userId); // OK
getUser(itemId); // コンパイルエラー
```

### cn — クラス名結合

```ts
import { cn } from "./utils/cn";

cn("btn", isActive && "btn-active", { "btn-sm": size === "sm" })
```

### format — フォーマットユーティリティ

```ts
import { formatDate, formatCurrency, formatRelativeTime } from "./utils/format";

formatDate(new Date())           // "2026/03/01"
formatCurrency(1980)             // "¥1,980"
formatRelativeTime(pastDate)     // "3分前"
```

---

## 設計原則

### TypeScript（Effective TypeScript 準拠）

- **タグ付きユニオン**: 不正な状態を型レベルで排除（`AsyncState`, `Result`）
- **ブランド型**: プリミティブ値の意味的区別（`UserId`, `EmailAddress`）
- **unknown の活用**: 外部入力を `unknown` で受け取り型ガードで絞り込む
- **網羅性チェック**: `assertUnreachable` で switch 漏れをコンパイルエラーに
- **ジェネリック**: 型パラメーターが 1 回しか使われない場合は使わない

### UI（Refactoring UI 準拠）

- **視覚的階層**: Primary/Secondary/Tertiary の 3 段階
- **セマンティックカラー**: Red/Yellow/Green/Blue を意味に応じて使用
- **アクセシビリティ**: `aria-*` 属性、キーボード操作、コントラスト比 4.5:1 以上
- **スペーシング**: Tailwind のスケール（4/8/12/16/24/32/48px）に従う
- **色以外でも情報を伝える**: アイコン + テキストを併用
