interface ErrorMessageProps {
  message: string;
  className?: string;
}

export function ErrorMessage({ message, className = '' }: ErrorMessageProps) {
  return (
    <div
      className={`bg-[var(--red-50)] border-l-4 border-[var(--red-500)] text-[var(--red-700)] px-5 py-4 rounded-r-lg ${className}`}
      role="alert"
      aria-live="polite"
      style={{ boxShadow: 'var(--shadow-sm)' }}
    >
      <p className="font-medium whitespace-pre-wrap break-words">{message}</p>
    </div>
  );
}

