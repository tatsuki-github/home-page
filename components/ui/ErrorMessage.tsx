interface ErrorMessageProps {
  message: string;
  className?: string;
}

export function ErrorMessage({ message, className = '' }: ErrorMessageProps) {
  return (
    <div
      className={`bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 dark:border-red-400 text-red-800 dark:text-red-200 px-5 py-4 rounded-r-lg shadow-sm ${className}`}
      role="alert"
      aria-live="polite"
    >
      <p className="font-medium whitespace-pre-wrap break-words">{message}</p>
    </div>
  );
}

