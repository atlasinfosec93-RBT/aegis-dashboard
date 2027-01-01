import { cn } from '@/utils/cn'
import { Card } from '@/components/ui'
import { AlertTriangle, Info, CheckCircle, XCircle, Clock, ChevronRight } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface Alert {
  id: string
  title: string
  description: string
  severity: 'critical' | 'warning' | 'info' | 'success'
  timestamp: string | Date
  acknowledged?: boolean
  source?: string
}

interface AlertFeedProps {
  alerts: Alert[]
  maxItems?: number
  onDismiss?: (_id: string) => void
  _onAcknowledge?: (_id: string) => void
  onViewAll?: () => void
  className?: string
}

const SEVERITY_CONFIG = {
  critical: { icon: XCircle, color: 'text-aegis-danger', bg: 'bg-aegis-danger/10', border: 'border-aegis-danger/20', label: 'Critical' },
  warning: { icon: AlertTriangle, color: 'text-aegis-warning', bg: 'bg-aegis-warning/10', border: 'border-aegis-warning/20', label: 'Warning' },
  info: { icon: Info, color: 'text-aegis-info', bg: 'bg-aegis-info/10', border: 'border-aegis-info/20', label: 'Info' },
  success: { icon: CheckCircle, color: 'text-aegis-success', bg: 'bg-aegis-success/10', border: 'border-aegis-success/20', label: 'Success' },
}

export function AlertFeed({ alerts, maxItems = 5, onDismiss, _onAcknowledge, onViewAll, className }: AlertFeedProps) {
  const displayAlerts = alerts.slice(0, maxItems)

  if (!displayAlerts.length) {
    return (
      <Card
        variant="default"
        padding="md"
        className={cn('glass-card-hover', className)}
        role="status"
        aria-live="polite"
        aria-label="Security alerts"
      >
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <CheckCircle className="h-12 w-12 text-aegis-success/50 mb-3" aria-hidden="true" />
          <p className="text-body text-aegis-text-secondary">No security alerts</p>
          <p className="text-body-sm text-aegis-text-muted mt-1">All systems operating normally</p>
        </div>
      </Card>
    )
  }

  return (
    <Card
      variant="default"
      padding="none"
      className={cn('overflow-hidden', className)}
      role="region"
      aria-label="Security alerts"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="px-6 py-4 border-b border-aegis-border/50 flex items-center justify-between">
        <h3 className="text-heading-sm font-semibold text-aegis-text-primary" id="alerts-heading">Security Alerts</h3>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-caption text-aegis-accent hover:text-aegis-accent-dim font-medium flex items-center gap-1"
            aria-label={`View all ${alerts.length} alerts`}
          >
            View all
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="divide-y divide-aegis-border/50" role="list" aria-labelledby="alerts-heading">
        {displayAlerts.map((alert) => {
          const config = SEVERITY_CONFIG[alert.severity]
          const Icon = config.icon
          const time = new Date(alert.timestamp)

          return (
            <div
              key={alert.id}
              className="px-6 py-4 hover:bg-aegis-bg-tertiary/50 transition-colors duration-150"
              role="listitem"
              aria-label={`${config.label} alert: ${alert.title}`}
            >
              <div className="flex items-start gap-3">
                <div className={cn('flex-shrink-0 p-1.5 rounded-lg', config.bg)} aria-hidden="true">
                  <Icon className={cn('h-4 w-4', config.color)} aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-body-sm font-medium text-aegis-text-primary truncate">
                      {alert.title}
                    </h4>
                    <div className="flex items-center gap-2">
                      <span className={cn('badge', `badge-${alert.severity === 'critical' ? 'danger' : alert.severity}`)} role="status" aria-live="polite">
                        {config.label}
                      </span>
                      <time className="text-caption text-aegis-text-muted" dateTime={time.toISOString()}>
                        {formatDistanceToNow(time, { addSuffix: true })}
                      </time>
                    </div>
                  </div>
                  <p className="text-body-sm text-aegis-text-muted mt-1 line-clamp-2">{alert.description}</p>
                  {alert.source && (
                    <p className="text-caption text-aegis-text-muted mt-2 flex items-center gap-1">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      Source: {alert.source}
                    </p>
                  )}
                </div>
                {onDismiss && !alert.acknowledged && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onDismiss(alert.id)
                    }}
                    className="flex-shrink-0 btn-ghost p-1.5 opacity-0 group-hover:opacity-100 transition-opacity text-aegis-text-muted hover:text-aegis-danger"
                    aria-label={`Dismiss alert: ${alert.title}`}
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {alerts.length > maxItems && (
        <div className="px-6 py-3 border-t border-aegis-border/50">
          <button
            onClick={onViewAll}
            className="w-full btn-secondary text-sm"
            aria-label={`View all ${alerts.length} alerts`}
          >
            View all {alerts.length} alerts
          </button>
        </div>
      )}
    </Card>
  )
}

interface AlertItemProps {
  alert: Alert
  onDismiss?: (_id: string) => void
}

export function AlertItem({ alert, onDismiss }: AlertItemProps) {
  const config = SEVERITY_CONFIG[alert.severity]
  const Icon = config.icon
  const time = new Date(alert.timestamp)

  return (
    <div className={cn('glass-card p-4', config.border)} role="alert" aria-live="assertive" aria-atomic="true">
      <div className="flex items-start gap-3">
        <div className={cn('flex-shrink-0 p-2 rounded-lg', config.bg)} aria-hidden="true">
          <Icon className={cn('h-5 w-5', config.color)} aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-body font-medium text-aegis-text-primary">{alert.title}</h4>
            <div className="flex items-center gap-2">
              <span className={cn('badge', `badge-${alert.severity === 'critical' ? 'danger' : alert.severity}`)} role="status" aria-live="polite">
                {config.label}
              </span>
              <time className="text-caption text-aegis-text-muted" dateTime={time.toISOString()}>
                {formatDistanceToNow(time, { addSuffix: true })}
              </time>
            </div>
          </div>
          <p className="text-body-sm text-aegis-text-muted mt-2">{alert.description}</p>
          {alert.source && (
            <p className="text-caption text-aegis-text-muted mt-3 flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" />
              Source: {alert.source}
            </p>
          )}
        </div>
        {onDismiss && (
          <button
            onClick={() => onDismiss(alert.id)}
            className="flex-shrink-0 btn-ghost p-2 text-aegis-text-muted hover:text-aegis-danger"
            aria-label={`Dismiss alert: ${alert.title}`}
          >
            <XCircle className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  )
}