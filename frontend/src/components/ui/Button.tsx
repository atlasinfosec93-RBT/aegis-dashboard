import { forwardRef, ButtonHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'icon'
  size?: 'sm' | 'md' | 'lg' | 'icon'
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, disabled, children, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aegis-accent focus-visible:ring-offset-2 focus-visible:ring-offset-aegis-bg-primary disabled:opacity-50 disabled:cursor-not-allowed'

    const variants = {
      primary: 'bg-aegis-accent text-aegis-bg-primary hover:bg-aegis-accent-dim shadow-[0_0_12px_rgba(0,212,255,0.3)] hover:shadow-[0_0_20px_rgba(0,212,255,0.5)]',
      secondary: 'bg-aegis-bg-tertiary text-aegis-text-primary border border-aegis-border hover:bg-aegis-bg-elevated hover:border-aegis-border-hover',
      ghost: 'bg-transparent text-aegis-text-secondary hover:bg-aegis-bg-tertiary hover:text-aegis-text-primary',
      danger: 'bg-aegis-danger/20 text-aegis-danger border border-aegis-danger/30 hover:bg-aegis-danger/30 hover:border-aegis-danger/50',
      icon: 'p-2',
    }

    const sizes = {
      sm: 'px-3 py-1.5 text-caption',
      md: 'px-4 py-2.5 text-body-sm',
      lg: 'px-6 py-3 text-body',
      icon: 'p-2',
    }

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'