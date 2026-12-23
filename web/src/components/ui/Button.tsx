import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  children: ReactNode;
}

const base =
  'inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-sm px-4 text-sm font-medium ' +
  'transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ' +
  'disabled:opacity-50 disabled:pointer-events-none';

const variants: Record<Variant, string> = {
  primary: 'bg-seal text-on-seal hover:bg-seal-hover',
  secondary: 'border border-hairline bg-surface text-ink hover:bg-buff/40',
  ghost: 'text-ink-muted hover:text-ink hover:bg-buff/30',
  danger: 'bg-danger text-on-seal hover:opacity-90',
};

export function Button({
  variant = 'primary',
  loading = false,
  children,
  disabled,
  className = '',
  ...rest
}: Props) {
  return (
    <button
      type="button"
      className={`${base} ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
