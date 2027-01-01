import { cn } from '@/utils/cn'
import { Card } from '@/components/ui'
import { ProgressRing } from '@/components/charts'
import { Cpu, MemoryStick, HardDrive, Wifi, Battery } from 'lucide-react'

interface VitalItemProps {
  label: string
  value: number
  unit?: string
  icon: React.ReactNode
  color: 'accent' | 'success' | 'warning' | 'danger' | 'silver'
  trend?: number
  max?: number
  className?: string
}

function VitalItem({ label, value, unit = '%', icon, color, trend, max = 100, className }: VitalItemProps) {
  const clampedValue = Math.max(0, Math.min(max, value))
  const trendText = trend !== undefined
    ? `${trend > 0 ? 'increased' : trend < 0 ? 'decreased' : 'unchanged'} by ${Math.abs(trend).toFixed(1)}% vs last hour`
    : ''

  return (
    <Card
      variant="default"
      padding="md"
      className={cn('glass-card-hover', className)}
      role="region"
      aria-label={label}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <p className="metric-label" id={`${label.toLowerCase().replace(/\s+/g, '-')}-label`}>{label}</p>
          <div className="flex items-baseline gap-1 mt-1" aria-live="polite" aria-atomic="true">
            <span className={cn('metric-value text-heading-lg font-bold', color !== 'silver' && `text-aegis-${color}`)} aria-label={`${label}: ${clampedValue.toFixed(clampedValue >= 100 ? 0 : 1)}${unit}`}>
              {clampedValue.toFixed(clampedValue >= 100 ? 0 : 1)}
            </span>
            <span className="text-body-sm text-aegis-text-muted self-end mb-1">{unit}</span>
          </div>
          {trend !== undefined && (
            <div className={cn('flex items-center gap-1 mt-2', trend > 0 ? 'text-aegis-success' : trend < 0 ? 'text-aegis-danger' : 'text-aegis-text-muted')} aria-live="polite" aria-atomic="true">
              <span className="text-caption font-medium">{trend > 0 ? '+' : ''}{trend.toFixed(1)}%</span>
              <span className="text-caption text-aegis-text-muted">vs last hour</span>
              <span className="sr-only">{trendText}</span>
            </div>
          )}
        </div>
        <div className="relative w-16 h-16 flex-shrink-0" aria-hidden="true">
          <ProgressRing
            value={(clampedValue / max) * 100}
            size={64}
            strokeWidth={5}
            color={color}
            aria-label={`${label} usage: ${clampedValue.toFixed(0)}%`}
          >
            {icon}
          </ProgressRing>
        </div>
      </div>
    </Card>
  )
}

interface SystemVitalsProps {
  cpu: { usage: number; trend?: number }
  memory: { usage: number; used: number; total: number; trend?: number }
  disk: { usage: number; used: number; total: number; trend?: number }
  network: { upload: number; download: number }
  battery?: { percentage: number; health: number; status: 'charging' | 'discharging' | 'full' | 'unknown' }
}

export function SystemVitals({ cpu, memory, disk, network, battery }: SystemVitalsProps) {
  const formatBytes = (bytes: number) => {
    if (bytes >= 1e12) return `${(bytes / 1e12).toFixed(1)} TB`
    if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(1)} GB`
    if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(1)} MB`
    return `${(bytes / 1e3).toFixed(1)} KB`
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <VitalItem
        label="CPU Usage"
        value={cpu.usage}
        icon={<Cpu className="h-5 w-5" />}
        color="accent"
        trend={cpu.trend}
      />
      <VitalItem
        label="Memory Usage"
        value={memory.usage}
        icon={<MemoryStick className="h-5 w-5" />}
        color="success"
        trend={memory.trend}
      />
      <VitalItem
        label="Disk Usage"
        value={disk.usage}
        icon={<HardDrive className="h-5 w-5" />}
        color="warning"
        trend={disk.trend}
      />
      <Card
        variant="default"
        padding="md"
        className="glass-card-hover"
        role="region"
        aria-label="Network I/O"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="metric-label" id="network-io-label">Network I/O</p>
            <div className="grid grid-cols-2 gap-4 mt-2" aria-live="polite" aria-atomic="true">
              <div>
                <p className="text-caption text-aegis-text-muted">Download</p>
                <p className="metric-value text-heading-sm font-bold text-aegis-accent" aria-label={`Download: ${formatBytes(network.download)}/s`}>
                  {formatBytes(network.download)}/s
                </p>
              </div>
              <div>
                <p className="text-caption text-aegis-text-muted">Upload</p>
                <p className="metric-value text-heading-sm font-bold text-aegis-success" aria-label={`Upload: ${formatBytes(network.upload)}/s`}>
                  {formatBytes(network.upload)}/s
                </p>
              </div>
            </div>
          </div>
          <div className="p-2 rounded-lg bg-aegis-accent/10 text-aegis-accent" aria-hidden="true">
            <Wifi className="h-6 w-6" />
          </div>
        </div>
      </Card>

      {battery && (
        <Card
          variant="default"
          padding="md"
          className="glass-card-hover"
          role="region"
          aria-label="Battery"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="metric-label" id="battery-label">Battery</p>
              <div className="flex items-baseline gap-1 mt-1" aria-live="polite" aria-atomic="true">
                <span className={cn('metric-value text-heading-lg font-bold', battery.status === 'charging' ? 'text-aegis-success' : 'text-aegis-text-primary')} aria-label={`Battery: ${battery.percentage.toFixed(0)}%`}>
                  {battery.percentage.toFixed(0)}
                </span>
                <span className="text-body-sm text-aegis-text-muted self-end mb-1">%</span>
              </div>
              <p className="text-caption text-aegis-text-muted mt-1 capitalize" aria-live="polite">{battery.status}</p>
            </div>
            <div className="relative w-16 h-16 flex-shrink-0" aria-hidden="true">
              <ProgressRing
                value={battery.percentage}
                size={64}
                strokeWidth={5}
                color={battery.status === 'charging' ? 'success' : battery.percentage < 20 ? 'danger' : 'accent'}
                aria-label={`Battery level: ${battery.percentage.toFixed(0)}%`}
              >
                <Battery className="h-5 w-5" />
              </ProgressRing>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-aegis-border/50" aria-live="polite">
            <p className="text-caption text-aegis-text-muted">Health: {battery.health.toFixed(0)}%</p>
          </div>
        </Card>
      )}
    </div>
  )
}