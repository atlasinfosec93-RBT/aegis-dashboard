import { useMemo } from 'react'
import { cn } from '@/utils/cn'
import { Link } from 'react-router-dom'
import {
  Cpu, MemoryStick, HardDrive, Wifi, Battery, ShieldCheck,
  AlertTriangle, TrendingUp, TrendingDown, ExternalLink,
  RefreshCw, Download, Terminal
} from 'lucide-react'
import { Card } from '@/components/ui'
import { CircularProgress, LineChart, BarChart } from '@/components/charts'
import { SystemVitals, AlertFeed, MetricCard } from '@/components/dashboard'
import { useSystemMetrics, useSecurityAlerts } from '@/hooks'
import { formatDistanceToNow } from 'date-fns'

function SecurityScoreCard({ score, trend }: { score: number; trend?: number }) {
  const getScoreColor = (value: number) => {
    if (value >= 80) return 'success' as const
    if (value >= 60) return 'accent' as const
    if (value >= 40) return 'warning' as const
    return 'danger' as const
  }

  const color = getScoreColor(score)
  const label = score >= 80 ? 'Secure' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Critical'

  return (
    <Card variant="elevated" padding="lg" className="relative overflow-hidden">
      <div className="absolute inset-0 radial-glow" aria-hidden="true" />
      <div className="relative flex flex-col items-center">
        <div className="mb-6">
          <CircularProgress
            value={score}
            size={200}
            strokeWidth={10}
            color={color}
            label="Security Health"
            subLabel={label}
          />
        </div>

        <div className="w-full grid grid-cols-3 gap-4 text-center">
          <div className="p-3 rounded-lg bg-aegis-bg-tertiary/50">
            <p className="metric-label">Firewall</p>
            <p className="metric-value text-heading-lg font-bold text-aegis-success">Active</p>
          </div>
          <div className="p-3 rounded-lg bg-aegis-bg-tertiary/50">
            <p className="metric-label">SSH</p>
            <p className="metric-value text-heading-lg font-bold text-aegis-success">Hardened</p>
          </div>
          <div className="p-3 rounded-lg bg-aegis-bg-tertiary/50">
            <p className="metric-label">Updates</p>
            <p className="metric-value text-heading-lg font-bold text-aegis-warning">3 Pending</p>
          </div>
        </div>

        {trend !== undefined && (
          <div className={cn('mt-4 flex items-center justify-center gap-1', trend >= 0 ? 'text-aegis-success' : 'text-aegis-danger')}>
            {trend >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
            <span className="text-body-sm font-medium">
              {trend >= 0 ? '+' : ''}{trend.toFixed(1)}% vs last week
            </span>
          </div>
        )}
      </div>
    </Card>
  )
}

function QuickActions() {
  return (
    <Card variant="default" padding="md" className="glass-card-hover">
      <h3 className="text-heading-sm font-semibold text-aegis-text-primary mb-4">Quick Actions</h3>
      <div className="grid grid-cols-2 gap-3">
        <Link to="/reports" className="btn-secondary w-full justify-center gap-2 hover:bg-aegis-accent/10 hover:border-aegis-accent/30">
          <Download className="h-4 w-4" />
          Export Report
        </Link>
        <Link to="/security" className="btn-secondary w-full justify-center gap-2">
          <ShieldCheck className="h-4 w-4" />
          Security Audit
        </Link>
        <Link to="/system" className="btn-secondary w-full justify-center gap-2">
          <Cpu className="h-4 w-4" />
          System Details
        </Link>
        <button className="btn-secondary w-full justify-center gap-2">
          <Terminal className="h-4 w-4" />
          Open Terminal
        </button>
      </div>
    </Card>
  )
}

function SystemCharts({ cpuHistory, memoryHistory, networkHistory }: {
  cpuHistory: Array<{ time: string; usage: number }>
  memoryHistory: Array<{ time: string; used: number; available: number }>
  networkHistory: Array<{ time: string; upload: number; download: number }>
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card variant="default" padding="md" className="glass-card-hover">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-heading-sm font-semibold text-aegis-text-primary">CPU Usage History</h3>
          <span className="badge badge-neutral">Last 60 min</span>
        </div>
        <LineChart
          data={cpuHistory}
          dataKey="usage"
          color="accent"
          height={200}
          showArea
          showGrid
          showXAxis
          yDomain={[0, 100]}
        />
      </Card>

      <Card variant="default" padding="md" className="glass-card-hover">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-heading-sm font-semibold text-aegis-text-primary">Memory Usage History</h3>
          <span className="badge badge-neutral">Last 60 min</span>
        </div>
        <LineChart
          data={memoryHistory}
          dataKey="used"
          color="success"
          height={200}
          showArea
          showGrid
          showXAxis
          yDomain={[0, 8 * 1024 * 1024 * 1024]}
        />
      </Card>

      <Card variant="default" padding="md" className="glass-card-hover lg:col-span-2">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-heading-sm font-semibold text-aegis-text-primary">Network Throughput</h3>
          <span className="badge badge-neutral">Last 60 min</span>
        </div>
        <BarChart
          data={networkHistory}
          dataKeys={[
            { key: 'download', color: 'accent', name: 'Download' },
            { key: 'upload', color: 'success', name: 'Upload' },
          ]}
          height={200}
          showGrid
          showXAxis
          barSize={10}
        />
      </Card>
    </div>
  )
}

export default function Overview() {
  const { overview, cpuHistory, memoryHistory, networkHistory, loading, error, connected, refresh } = useSystemMetrics()
  const { alerts, loading: alertsLoading } = useSecurityAlerts()

  const securityScore = useMemo(() => {
    if (!overview) return 75
    let score = 100
    if (overview.cpu.usage > 80) score -= 15
    else if (overview.cpu.usage > 60) score -= 5
    if (overview.memory.usagePercent > 85) score -= 15
    else if (overview.memory.usagePercent > 70) score -= 5
    if (overview.disk.some(d => d.usagePercent > 90)) score -= 10
    else if (overview.disk.some(d => d.usagePercent > 80)) score -= 5
    return Math.max(0, score)
  }, [overview])

  const securityTrend = useMemo(() => {
    return 2.3
  }, [])

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display-sm font-bold text-aegis-text-primary">Overview</h1>
            <p className="text-body text-aegis-text-muted">System security and health at a glance</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={cn('h-2 w-2 rounded-full', connected ? 'bg-aegis-success' : 'bg-aegis-danger')} />
            <span className="text-caption text-aegis-text-muted">{connected ? 'Live' : 'Offline'}</span>
          </div>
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
        <AlertTriangle className="h-12 w-12 text-aegis-danger mx-auto mb-4" />
        <h2 className="text-heading-lg font-semibold text-aegis-text-primary mb-2">Failed to load data</h2>
        <p className="text-body text-aegis-text-muted mb-4">{error}</p>
        <button onClick={refresh} className="btn-primary">
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-aegis-text-primary">Overview</h1>
          <p className="text-body text-aegis-text-muted">System security and health at a glance</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-aegis-bg-tertiary border border-aegis-border">
            <span className={cn('h-2 w-2 rounded-full', connected ? 'bg-aegis-success' : 'bg-aegis-danger')} />
            <span className="text-body-sm font-mono text-aegis-text-secondary">{connected ? 'Live' : 'Offline'}</span>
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
          trend={{ value: 2.1, label: 'vs 1h ago' }}
        />
        <MetricCard
          title="Memory Usage"
          value={overview?.memory.usagePercent.toFixed(1) ?? '0'}
          unit="%"
          icon={<MemoryStick className="h-5 w-5" />}
          iconColor="success"
          trend={{ value: -1.2, label: 'vs 1h ago' }}
        />
        <MetricCard
          title="Disk Usage"
          value={overview?.disk[0]?.usagePercent.toFixed(1) ?? '0'}
          unit="%"
          icon={<HardDrive className="h-5 w-5" />}
          iconColor="warning"
          trend={{ value: 0.3, label: 'vs 1h ago' }}
        />
        <MetricCard
          title="Uptime"
          value={overview ? Math.floor(overview.uptime / 86400) : '0'}
          unit="days"
          icon={<Battery className="h-5 w-5" />}
          iconColor="silver"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SecurityScoreCard score={securityScore} trend={securityTrend} />
        </div>
        <div className="space-y-4">
          <QuickActions />
          <SystemVitals
            cpu={{ usage: overview?.cpu.usage ?? 0, trend: 2.1 }}
            memory={{ usage: overview?.memory.usagePercent ?? 0, used: overview?.memory.used ?? 0, total: overview?.memory.total ?? 0, trend: -1.2 }}
            disk={{ usage: overview?.disk[0]?.usagePercent ?? 0, used: overview?.disk[0]?.used ?? 0, total: overview?.disk[0]?.total ?? 0, trend: 0.3 }}
            network={{ upload: overview?.network.bytesSent ?? 0, download: overview?.network.bytesRecv ?? 0 }}
            battery={overview?.battery ? {
              percentage: overview.battery.percentage,
              health: overview.battery.health,
              status: overview.battery.status,
            } : undefined}
          />
        </div>
      </div>

      <SystemCharts
        cpuHistory={cpuHistory}
        memoryHistory={memoryHistory}
        networkHistory={networkHistory}
      />

      <AlertFeed alerts={alerts} maxItems={5} />
    </div>
  )
}

