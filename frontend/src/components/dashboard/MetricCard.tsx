import { cn } from '@/utils/cn'
import { Card } from '@/components/ui'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface MetricCardProps {
  title: string
  value: string | number
  unit?: string
  trend?: {
    value: number
    label?: string
  }
  icon?: React.ReactNode
  iconColor?: 'accent' | 'success' | 'warning' | 'danger' | 'silver'
  variant?: 'default' | 'highlight'
  className?: string
}

const ICON_COLORS = {
  accent: 'text-aegis-accent',
  success: 'text-aegis-success',
  warning: 'text-aegis-warning',
  danger: 'text-aegis-danger',
  silver: 'text-aegis-silver-dim',
}

const ICON_BG_COLORS = {
  accent: 'bg-aegis-accent/10',
  success: 'bg-aegis-success/10',
  warning: 'bg-aegis-warning/10',
  danger: 'bg-aegis-danger/10',
  silver: 'bg-aegis-silver-dim/10',
}

export function MetricCard({
  title,
  value,
  unit,
  trend,
  icon,
  iconColor = 'accent',
  variant = 'default',
  className,
}: MetricCardProps) {
  const trendValue = trend?.value ?? 0
  const trendDirection = trendValue > 0 ? 'up' : trendValue < 0 ? 'down' : 'neutral'
  const TrendIcon = trendDirection === 'up' ? TrendingUp : trendDirection === 'down' ? TrendingDown : Minus
  const trendColor = trendDirection === 'up' ? 'text-aegis-success' : trendDirection === 'down' ? 'text-aegis-danger' : 'text-aegis-text-muted'

  const trendText = trend
    ? `${trendValue > 0 ? 'increased' : trendValue < 0 ? 'decreased' : 'unchanged'} by ${Math.abs(trendValue).toFixed(1)}%${trend.label ? ` ${trend.label}` : ''}`
    : ''

  return (
    <Card
      variant={variant === 'highlight' ? 'elevated' : 'default'}
      className={cn('glass-card-hover', className)}
      padding="md"
      role="region"
      aria-label={title}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="metric-label" id={`${title.toLowerCase().replace(/\s+/g, '-')}-label`}>{title}</p>
          <div className="flex items-baseline gap-1 mt-1" aria-live="polite" aria-atomic="true">
            <span className="metric-value text-display-sm font-bold text-aegis-text-primary" aria-label={`${title}: ${value}${unit ? ` ${unit}` : ''}`}>
              {value}
            </span>
            {unit && <span className="text-body-sm text-aegis-text-muted self-end mb-1">{unit}</span>}
          </div>
          {trend && (
            <div className={cn('flex items-center gap-1 mt-2', trendColor)} aria-live="polite" aria-atomic="true">
              <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-caption font-medium">
                {trendValue > 0 ? '+' : ''}{trendValue.toFixed(1)}%
              </span>
              {trend.label && (
                <span className="text-caption text-aegis-text-muted">{trend.label}</span>
              )}
              <span className="sr-only">{trendText}</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={cn('flex-shrink-0 p-2 rounded-lg', ICON_BG_COLORS[iconColor], ICON_COLORS[iconColor])} aria-hidden="true">
            {icon}
          </div>
        )}
      </div>
    </Card>
  )
}

interface StatCardProps {
  label: string
  value: string | number
  unit?: string
  icon?: React.ReactNode
  color?: 'accent' | 'success' | 'warning' | 'danger' | 'silver'
  className?: string
}

export function StatCard({ label, value, unit, icon, color = 'accent', className }: StatCardProps) {
  return (
    <Card
      variant="default"
      padding="md"
      className={cn('glass-card-hover text-center', className)}
      role="region"
      aria-label={label}
    >
      {icon && (
        <div className={cn('flex justify-center mb-3', ICON_COLORS[color])} aria-hidden="true">
          {icon}
        </div>
      )}
      <div className="flex items-baseline justify-center gap-1" aria-live="polite" aria-atomic="true">
        <span className={cn('metric-value text-display-md font-bold', ICON_COLORS[color])} aria-label={`${label}: ${value}${unit ? ` ${unit}` : ''}`}>
          {value}
        </span>
        {unit && <span className="text-body-sm text-aegis-text-muted self-end mb-1">{unit}</span>}
      </div>
      <p className="metric-label mt-2" id={`${label.toLowerCase().replace(/\s+/g, '-')}-label`}>{label}</p>
    </Card>
  )
}