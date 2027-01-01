import { useEffect, useRef } from 'react'
import { cn } from '@/utils/cn'

interface CircularProgressProps {
  value: number
  size?: number
  strokeWidth?: number
  showValue?: boolean
  label?: string
  subLabel?: string
  color?: 'accent' | 'success' | 'warning' | 'danger' | 'silver'
  animated?: boolean
  className?: string
}

const COLOR_MAP = {
  accent: 'stroke-aegis-accent',
  success: 'stroke-aegis-success',
  warning: 'stroke-aegis-warning',
  danger: 'stroke-aegis-danger',
  silver: 'stroke-aegis-silver-dim',
}

const BG_COLOR_MAP = {
  accent: 'stroke-aegis-accent/10',
  success: 'stroke-aegis-success/10',
  warning: 'stroke-aegis-warning/10',
  danger: 'stroke-aegis-danger/10',
  silver: 'stroke-aegis-silver-dim/10',
}

export function CircularProgress({
  value,
  size = 160,
  strokeWidth = 8,
  showValue = true,
  label,
  subLabel,
  color = 'accent',
  animated = true,
  className,
  'aria-label': ariaLabel,
}: CircularProgressProps & { 'aria-label'?: string }) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const progress = Math.max(0, Math.min(100, value))
  const offset = circumference - (progress / 100) * circumference

  const svgRef = useRef<SVGCircleElement>(null)

  useEffect(() => {
    if (animated && svgRef.current) {
      svgRef.current.style.strokeDashoffset = circumference.toString()
      requestAnimationFrame(() => {
        if (svgRef.current) {
          svgRef.current.style.transition = 'stroke-dashoffset 1.5s cubic-bezier(0.34, 1.56, 0.64, 1)'
          svgRef.current.style.strokeDashoffset = offset.toString()
        }
      })
    }
  }, [progress, animated, circumference, offset])

  const defaultAriaLabel = label ? `${label}: ${Math.round(progress)}%` : `${Math.round(progress)}%`

  return (
    <div className={cn('relative flex flex-col items-center', className)} role="img" aria-label={ariaLabel || defaultAriaLabel}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className={cn(BG_COLOR_MAP[color])}
          />
          <circle
            ref={svgRef}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={animated ? circumference : offset}
            className={cn('progress-ring-circle', COLOR_MAP[color], 'transition-all duration-1000 ease-spring')}
            style={{ filter: 'drop-shadow(0 0 8px currentColor)' }}
          />
        </svg>

        {showValue && (
          <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <div className="text-center">
              <span className={cn('metric-value text-display-sm font-bold', color === 'danger' && 'text-aegis-danger', color === 'warning' && 'text-aegis-warning', color === 'success' && 'text-aegis-success', 'text-aegis-text-primary')}>
                {Math.round(progress)}
              </span>
              <span className="text-body-sm text-aegis-text-muted ml-1">%</span>
            </div>
          </div>
        )}
      </div>

      {(label || subLabel) && (
        <div className="mt-4 text-center" aria-hidden="true">
          {label && <p className="text-heading-sm font-medium text-aegis-text-primary">{label}</p>}
          {subLabel && <p className="text-body-sm text-aegis-text-muted mt-1">{subLabel}</p>}
        </div>
      )}
    </div>
  )
}

interface ProgressRingProps {
  value: number
  size?: number
  strokeWidth?: number
  color?: 'accent' | 'success' | 'warning' | 'danger' | 'silver'
  className?: string
  children?: React.ReactNode
}

export function ProgressRing({
  value,
  size = 80,
  strokeWidth = 6,
  color = 'accent',
  className,
  children,
  'aria-label': ariaLabel,
}: ProgressRingProps & { 'aria-label'?: string }) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const progress = Math.max(0, Math.min(100, value))
  const offset = circumference - (progress / 100) * circumference

  const defaultAriaLabel = children
    ? `${children}, ${Math.round(progress)}%`
    : `${Math.round(progress)}%`

  return (
    <div className={cn('relative', className)} style={{ width: size, height: size }} role="img" aria-label={ariaLabel || defaultAriaLabel}>
      <svg width={size} height={size} className="transform -rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className={BG_COLOR_MAP[color]}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn('progress-ring-circle', COLOR_MAP[color])}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
        {children || (
          <span className={cn('metric-value text-heading-sm font-bold', COLOR_MAP[color].replace('stroke-', 'text-'))}>
            {Math.round(progress)}%
          </span>
        )}
      </div>
    </div>
  )
}