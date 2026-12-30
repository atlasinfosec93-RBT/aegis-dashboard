import { cn } from '@/utils/cn'

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'card'
  width?: string | number
  height?: string | number
}

export function Skeleton({ className, variant = 'rectangular', width, height, ...props }: SkeletonProps) {
  const variants = {
    text: 'h-4 rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
    card: 'rounded-xl',
  }

  return (
    <div
      className={cn(
        'bg-aegis-bg-tertiary animate-pulse',
        variants[variant],
        className
      )}
      style={{ width, height }}
      {...props}
    />
  )
}

export function PageLoader() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-16 h-16">
          <svg className="w-full h-full text-aegis-accent" viewBox="0 0 48 48">
            <circle
              className="opacity-25"
              cx="24"
              cy="24"
              r="20"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="animate-spin transform-origin-center"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              d="M24 4C12.95 4 4 12.95 4 24"
            />
          </svg>
        </div>
        <p className="text-body text-aegis-text-muted">Loading AEGIS...</p>
      </div>
    </div>
  )
}

export function CardSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton variant="text" width="40%" height="1.25rem" />
        <Skeleton variant="circular" width="2rem" height="2rem" />
      </div>
      <Skeleton variant="text" width="60%" height="2.5rem" />
      <Skeleton variant="text" width="100%" height="1rem" />
      <Skeleton variant="text" width="80%" height="1rem" />
    </div>
  )
}

export function MetricCardSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton variant="text" width="30%" height="0.75rem" />
      <Skeleton variant="text" width="50%" height="3rem" />
      <Skeleton variant="text" width="100%" height="0.5rem" />
    </div>
  )
}

export function ChartSkeleton({ height = 300 }: { height?: number }) {
  return (
    <Skeleton variant="rectangular" width="100%" height={height} />
  )
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(6, 1fr)' }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} variant="text" width="80%" height="0.75rem" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, row) => (
        <div key={row} className="grid gap-4" style={{ gridTemplateColumns: 'repeat(6, 1fr)' }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} variant="text" width="90%" height="1rem" />
          ))}
        </div>
      ))}
    </div>
  )
}

export function SidebarSkeleton() {
  return (
    <div className="space-y-2 p-4">
      <Skeleton variant="rectangular" width="100%" height="2.5rem" />
      <div className="pt-4 space-y-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <Skeleton key={i} variant="rectangular" width="100%" height="2.5rem" />
        ))}
      </div>
    </div>
  )
}