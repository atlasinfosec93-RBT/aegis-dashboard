import { useState, useMemo } from 'react'
import { cn } from '@/utils/cn'
import { Cpu, MemoryStick, HardDrive, Battery, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react'
import { Card } from '@/components/ui'
import { LineChart, MultiLineChart, BarChart } from '@/components/charts'
import { MetricCard, SystemVitals } from '@/components/dashboard'
import { useSystemMetrics } from '@/hooks'
import { formatDistanceToNow } from 'date-fns'

const TIME_RANGES = [
  { value: '1h', label: '1 Hour', points: 60 },
  { value: '6h', label: '6 Hours', points: 72 },
  { value: '24h', label: '24 Hours', points: 144 },
  { value: '7d', label: '7 Days', points: 168 },
] as const

type TimeRange = typeof TIME_RANGES[number]['value']

export default function SystemMonitor() {
  const { overview, cpuHistory, memoryHistory, networkHistory, loading, error, refresh } = useSystemMetrics()
  const [timeRange, setTimeRange] = useState<TimeRange>('1h')

  const filteredCpuHistory = useMemo(() => {
    const points = TIME_RANGES.find(r => r.value === timeRange)?.points || 60
    return cpuHistory.slice(-points)
  }, [cpuHistory, timeRange])

  const filteredMemoryHistory = useMemo(() => {
    const points = TIME_RANGES.find(r => r.value === timeRange)?.points || 60
    return memoryHistory.slice(-points)
  }, [memoryHistory, timeRange])

  const filteredNetworkHistory = useMemo(() => {
    const points = TIME_RANGES.find(r => r.value === timeRange)?.points || 60
    return networkHistory.slice(-points)
  }, [networkHistory, timeRange])

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display-sm font-bold text-aegis-text-primary">System Monitor</h1>
            <p className="text-body text-aegis-text-muted">Detailed system metrics and historical data</p>
          </div>
          <button className="btn-ghost p-2" aria-label="Refresh">
            <RefreshCw className="h-5 w-5 animate-spin" />
          </button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1,2,3,4].map(i => <div key={i}><div className="skeleton h-24 rounded-xl" /></div>)}
        </div>
        <div className="skeleton h-80 rounded-xl" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="glass-card p-8 text-center">
        <h2 className="text-heading-lg font-semibold text-aegis-text-primary mb-2">Failed to load data</h2>
        <p className="text-body text-aegis-text-muted mb-4">{error}</p>
        <button onClick={refresh} className="btn-primary">
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry
        </button>
      </div>
    )
  }

  const cpuTrend = 2.1
  const memTrend = -1.2
  const diskTrend = 0.3
  const netTrend = 5.7

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-aegis-text-primary">System Monitor</h1>
          <p className="text-body text-aegis-text-muted">Detailed system metrics and historical data</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1 bg-aegis-bg-tertiary rounded-lg p-1 border border-aegis-border">
            {TIME_RANGES.map(range => (
              <button
                key={range.value}
                onClick={() => setTimeRange(range.value)}
                className={cn(
                  'px-3 py-1.5 text-caption font-medium rounded-md transition-colors duration-150',
                  timeRange === range.value
                    ? 'bg-aegis-accent text-aegis-bg-primary'
                    : 'text-aegis-text-muted hover:text-aegis-text-primary'
                )}
              >
                {range.label}
              </button>
            ))}
          </div>
          <button onClick={refresh} className="btn-ghost p-2" aria-label="Refresh data">
            <RefreshCw className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="CPU Usage"
          value={overview?.cpu.usage.toFixed(1) ?? '0'}
          unit="%"
          icon={<Cpu className="h-5 w-5" />}
          iconColor="accent"
          trend={{ value: cpuTrend, label: 'vs 1h ago' }}
        />
        <MetricCard
          title="Memory Usage"
          value={overview?.memory.usagePercent.toFixed(1) ?? '0'}
          unit="%"
          icon={<MemoryStick className="h-5 w-5" />}
          iconColor="success"
          trend={{ value: memTrend, label: 'vs 1h ago' }}
        />
        <MetricCard
          title="Disk Usage"
          value={overview?.disk[0]?.usagePercent.toFixed(1) ?? '0'}
          unit="%"
          icon={<HardDrive className="h-5 w-5" />}
          iconColor="warning"
          trend={{ value: diskTrend, label: 'vs 1h ago' }}
        />
        <MetricCard
          title="Network I/O"
          value={(overview?.network.bytesSent ?? 0 / 1024 / 1024).toFixed(1)}
          unit="MB/s"
          icon={<Battery className="h-5 w-5" />}
          iconColor="silver"
          trend={{ value: netTrend, label: 'vs 1h ago' }}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <Card variant="default" padding="md" className="glass-card-hover">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-heading-sm font-semibold text-aegis-text-primary">CPU Usage (Per Core)</h3>
              <span className="badge badge-neutral">{timeRange}</span>
            </div>
            <MultiLineChart
              data={filteredCpuHistory}
              lines={[
                { dataKey: 'core0', color: 'accent', name: 'Core 0' },
                { dataKey: 'core1', color: 'success', name: 'Core 1' },
                { dataKey: 'core2', color: 'warning', name: 'Core 2' },
                { dataKey: 'core3', color: 'danger', name: 'Core 3' },
              ]}
              height={250}
              showGrid
              showXAxis
            />
          </Card>

          <Card variant="default" padding="md" className="glass-card-hover">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-heading-sm font-semibold text-aegis-text-primary">Memory Breakdown</h3>
              <span className="badge badge-neutral">{timeRange}</span>
            </div>
            <MultiLineChart
              data={filteredMemoryHistory}
              lines={[
                { dataKey: 'used', color: 'accent', name: 'Used' },
                { dataKey: 'cached', color: 'success', name: 'Cached' },
                { dataKey: 'buffers', color: 'warning', name: 'Buffers' },
                { dataKey: 'swapUsed', color: 'danger', name: 'Swap' },
              ]}
              height={250}
              showGrid
              showXAxis
            />
          </Card>
        </div>

        <div className="space-y-4">
          <SystemVitals
            cpu={{ usage: overview?.cpu.usage ?? 0, trend: cpuTrend }}
            memory={{ usage: overview?.memory.usagePercent ?? 0, used: overview?.memory.used ?? 0, total: overview?.memory.total ?? 0, trend: memTrend }}
            disk={{ usage: overview?.disk[0]?.usagePercent ?? 0, used: overview?.disk[0]?.used ?? 0, total: overview?.disk[0]?.total ?? 0, trend: diskTrend }}
            network={{ upload: overview?.network.bytesSent ?? 0, download: overview?.network.bytesRecv ?? 0 }}
            battery={overview?.battery ? {
              percentage: overview.battery.percentage,
              health: overview.battery.health,
              status: overview.battery.status,
            } : undefined}
          />

          <Card variant="default" padding="md" className="glass-card-hover">
            <h3 className="text-heading-sm font-semibold text-aegis-text-primary mb-4">CPU Details</h3>
            <div className="space-y-3">
              {overview?.cpu.cores.map((core, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-caption text-aegis-text-muted w-12">Core {core.core}</span>
                  <div className="flex-1 h-2 bg-aegis-bg-tertiary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-aegis-accent to-aegis-accent-dim rounded-full transition-all duration-500"
                      style={{ width: `${core.usage}%` }}
                    />
                  </div>
                  <span className="text-body-sm font-mono text-aegis-text-primary w-20 text-right">
                    {core.usage.toFixed(1)}%
                  </span>
                  <span className="text-caption text-aegis-text-muted font-mono w-24 text-right">
                    {core.frequency} MHz
                  </span>
                </div>
              ))}
              <div className="pt-2 border-t border-aegis-border/50 flex items-center justify-between text-body-sm">
                <span className="text-aegis-text-muted">Model</span>
                <span className="text-aegis-text-primary font-mono">{overview?.cpu.model}</span>
              </div>
              <div className="flex items-center justify-between text-body-sm">
                <span className="text-aegis-text-muted">Vendor</span>
                <span className="text-aegis-text-primary font-mono">{overview?.cpu.vendor}</span>
              </div>
              {overview?.cpu.temperature !== undefined && (
                <div className="flex items-center justify-between text-body-sm">
                  <span className="text-aegis-text-muted">Temperature</span>
                  <span className={cn('font-mono', overview.cpu.temperature! > 70 ? 'text-aegis-danger' : overview.cpu.temperature! > 50 ? 'text-aegis-warning' : 'text-aegis-success')}>
                    {overview.cpu.temperature}°C
                  </span>
                </div>
              )}
            </div>
          </Card>

          <Card variant="default" padding="md" className="glass-card-hover">
            <h3 className="text-heading-sm font-semibold text-aegis-text-primary mb-4">Disk Partitions</h3>
            <div className="space-y-3">
              {overview?.disk.map((disk, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-body-sm font-medium text-aegis-text-primary truncate">{disk.mountpoint}</span>
                      <span className="text-body-sm text-aegis-text-muted">{disk.fstype}</span>
                    </div>
                    <div className="flex-1 h-2 bg-aegis-bg-tertiary rounded-full overflow-hidden mt-1">
                      <div
                        className="h-full bg-gradient-to-r from-aegis-warning to-aegis-warning/70 rounded-full transition-all duration-500"
                        style={{ width: `${disk.usagePercent}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right w-40">
                    <span className="text-body-sm font-mono text-aegis-text-primary">{disk.usagePercent.toFixed(1)}%</span>
                    <p className="text-caption text-aegis-text-muted">{disk.used / 1024 / 1024 / 1024} GB / {disk.total / 1024 / 1024 / 1024} GB</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card variant="default" padding="md" className="glass-card-hover">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-heading-sm font-semibold text-aegis-text-primary">Network Throughput</h3>
            <span className="badge badge-neutral">{timeRange}</span>
          </div>
          <BarChart
            data={filteredNetworkHistory}
            dataKeys={[
              { key: 'download', color: 'accent', name: 'Download' },
              { key: 'upload', color: 'success', name: 'Upload' },
            ]}
            height={250}
            showGrid
            showXAxis
            barSize={8}
          />
        </Card>

        <Card variant="default" padding="md" className="glass-card-hover">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-heading-sm font-semibold text-aegis-text-primary">Load Average</h3>
            <span className="badge badge-neutral">1m / 5m / 15m</span>
          </div>
          <div className="space-y-4">
            {overview?.loadAverage.map((load, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-body-sm text-aegis-text-muted">{['1 min', '5 min', '15 min'][i]}</span>
                  <span className="text-body-sm font-mono font-medium text-aegis-text-primary">{load.toFixed(2)}</span>
                </div>
                <div className="h-2 bg-aegis-bg-tertiary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-aegis-accent to-aegis-success rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (load / 4) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

