import { forwardRef, ReactNode } from 'react';
import { COMMON_STYLES } from '@/lib/config/ui';

interface FormFieldProps {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'password' | 'date' | 'textarea';
  required?: boolean;
  error?: string;
  disabled?: boolean;
  defaultValue?: string;
  placeholder?: string;
  pattern?: string;
  rows?: number;
  autoComplete?: string;
  className?: string;
  labelClassName?: string;
  inputClassName?: string;
  children?: ReactNode;
}

export const FormField = forwardRef<
  HTMLInputElement | HTMLTextAreaElement,
  FormFieldProps
>(
  (
    {
      label,
      name,
      type = 'text',
      required = false,
      error,
      disabled = false,
      defaultValue,
      placeholder,
      pattern,
      rows,
      autoComplete,
      className = '',
      labelClassName = '',
      inputClassName = '',
      children,
    },
    ref
  ) => {
    const baseInputClasses = `w-full px-4 py-3 ${COMMON_STYLES.border} ${COMMON_STYLES.rounded} bg-white dark:bg-zinc-900 text-black dark:text-zinc-50 ${COMMON_STYLES.focusRing} ${COMMON_STYLES.transition} ${inputClassName}`;

    const inputClasses =
      type === 'textarea'
        ? `${baseInputClasses} font-mono text-sm resize-y`
        : type === 'text' && name === 'slug'
        ? `${baseInputClasses} font-mono text-sm`
        : baseInputClasses;

    return (
      <div className={`space-y-2 ${className}`}>
        <label
          htmlFor={name}
          className={`block text-sm font-semibold text-black dark:text-zinc-50 uppercase tracking-wide ${labelClassName}`}
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
          {children}
        </label>

        {type === 'textarea' ? (
          <textarea
            id={name}
            name={name}
            required={required}
            disabled={disabled}
            defaultValue={defaultValue}
            placeholder={placeholder}
            rows={rows}
            className={inputClasses}
            ref={ref as React.Ref<HTMLTextAreaElement>}
          />
        ) : (
          <input
            id={name}
            name={name}
            type={type}
            required={required}
            disabled={disabled}
            defaultValue={defaultValue}
            placeholder={placeholder}
            pattern={pattern}
            autoComplete={autoComplete}
            className={inputClasses}
            ref={ref as React.Ref<HTMLInputElement>}
          />
        )}

        {error && (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        )}
      </div>
    );
  }
);

FormField.displayName = 'FormField';
