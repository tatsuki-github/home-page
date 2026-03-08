/**
 * Form — バリデーション対応フォームラッパー
 *
 * 設計原則（Refactoring UI）:
 * - ラベル上部配置でスキャン性を確保
 * - インラインエラー（フィールド直下）を最推奨パターンで実装
 *
 * アクセシビリティ: Form.Field で id/aria-invalid/aria-describedby を注入。Postel's Law: エラーは「〇〇してください」等の支援的表現を推奨
 */

import React, {
  createContext,
  FormHTMLAttributes,
  ReactNode,
  useContext,
  useId,
} from "react";

// ================================================================
// Context
// ================================================================

interface FormFieldContext {
  id: string;
  name: string;
  error?: string;
  required?: boolean;
}

const FieldContext = createContext<FormFieldContext | null>(null);

function useFieldContext() {
  const ctx = useContext(FieldContext);
  if (!ctx)
    throw new Error(
      "Form.Label / Form.Control / Form.Error は Form.Field の内部で使用してください"
    );
  return ctx;
}

// ================================================================
// Form
// ================================================================

interface FormProps extends FormHTMLAttributes<HTMLFormElement> {
  children: ReactNode;
}

// Form.Field の props 型（FormSubComponents より前に定義が必要）
interface FormFieldProps {
  name: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}

// サブコンポーネント型定義（Form.Field, Form.Label 等のTypeScript補完を有効化）
interface FormSubComponents {
  Field: (props: FormFieldProps) => JSX.Element;
  Label: (props: { children: ReactNode; className?: string }) => JSX.Element;
  Control: (props: {
    children: (props: {
      id: string;
      name: string;
      "aria-invalid"?: true;
      "aria-describedby"?: string;
      required?: boolean;
    }) => ReactNode;
  }) => JSX.Element;
  Error: (props: { className?: string }) => JSX.Element | null;
  Hint: (props: { children: ReactNode; className?: string }) => JSX.Element | null;
  Section: (props: {
    title: string;
    description?: string;
    children: ReactNode;
  }) => JSX.Element;
}

export const Form = function Form({
  children,
  className = "",
  ...props
}: FormProps) {
  return (
    <form
      className={["flex flex-col gap-6", className].filter(Boolean).join(" ")}
      noValidate
      {...props}
    >
      {children}
    </form>
  );
} as React.FC<FormProps> & FormSubComponents;

// ================================================================
// Form.Field
// ================================================================

Form.Field = function FormField({
  name,
  error,
  required,
  children,
}: FormFieldProps) {
  const id = useId();
  return (
    <FieldContext.Provider value={{ id, name, error, required }}>
      <div className="flex flex-col gap-2">{children}</div>
    </FieldContext.Provider>
  );
};

// ================================================================
// Form.Label
// ================================================================

Form.Label = function FormLabel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const { id, required } = useFieldContext();
  return (
    <label
      htmlFor={id}
      className={[
        "text-sm font-medium text-slate-700",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
      {required && (
        <span className="ml-1 text-red-500 text-xs" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
};

// ================================================================
// Form.Control — id / name / aria-invalid / aria-describedby を注入
// ================================================================

Form.Control = function FormControl({
  children,
}: {
  children: (props: {
    id: string;
    name: string;
    "aria-invalid"?: true;
    "aria-describedby"?: string;
    required?: boolean;
  }) => ReactNode;
}) {
  const { id, name, error, required } = useFieldContext();
  const descId = `${id}-desc`;
  return (
    <>
      {children({
        id,
        name,
        ...(error ? { "aria-invalid": true as const } : {}),
        ...(error ? { "aria-describedby": descId } : {}),
        ...(required ? { required } : {}),
      })}
    </>
  );
};

// ================================================================
// Form.Error
// ================================================================

Form.Error = function FormError({ className = "" }: { className?: string }) {
  const { id, error } = useFieldContext();
  if (!error) return null;
  return (
    <p
      id={`${id}-desc`}
      className={["text-xs text-red-600", className].filter(Boolean).join(" ")}
      role="alert"
    >
      {error}
    </p>
  );
};

// ================================================================
// Form.Hint — エラーがある場合は非表示
// ================================================================

Form.Hint = function FormHint({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const { error } = useFieldContext();
  if (error) return null;
  return (
    <p
      className={["text-xs text-slate-500", className]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </p>
  );
};

// ================================================================
// Form.Section — フィールドのグループに見出しをつける
// ================================================================

Form.Section = function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-1">
        <span className="block text-base font-semibold text-slate-900">
          {title}
        </span>
        {description && (
          <span className="block text-sm text-slate-500 mt-0.5">
            {description}
          </span>
        )}
      </legend>
      {children}
    </fieldset>
  );
};

// 使用例:
// interface LoginForm { email: string; password: string; }
// const [errors, setErrors] = useState<Partial<LoginForm>>({});
//
// <Form onSubmit={handleSubmit}>
//   <Form.Section title="ログイン情報">
//     <Form.Field name="email" error={errors.email} required>
//       <Form.Label>メールアドレス</Form.Label>
//       <Form.Control>
//         {(props) => (
//           <input
//             {...props}
//             type="email"
//             placeholder="user@example.com"
//             className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
//           />
//         )}
//       </Form.Control>
//       <Form.Error />
//       <Form.Hint>登録済みのメールアドレスを入力してください</Form.Hint>
//     </Form.Field>
//
//     <Form.Field name="password" error={errors.password} required>
//       <Form.Label>パスワード</Form.Label>
//       <Form.Control>
//         {(props) => (
//           <input
//             {...props}
//             type="password"
//             className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
//           />
//         )}
//       </Form.Control>
//       <Form.Error />
//     </Form.Field>
//   </Form.Section>
//
//   <Button type="submit" fullWidth>ログイン</Button>
// </Form>
