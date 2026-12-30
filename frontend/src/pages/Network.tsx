import { useState, useMemo } from 'react'
import { Wifi, WifiOff, ArrowUp, ArrowDown, Shield, Search, Filter, RefreshCw, ExternalLink } from 'lucide-react'
import { Card } from '@/components/ui'
import { BarChart, LineChart } from '@/components/charts'
import { MetricCard } from '@/components/dashboard'
import { useSystemMetrics } from '@/hooks'
import { cn } from '@/utils/cn'

const TIME_RANGES = [
  { value: '1h', label: '1 Hour', points: 60 },
  { value: '6h', label: '6 Hours', points: 72 },
  { value: '24h', label: '24 Hours', points: 144 },
  { value: '7d', label: '7 Days', points: 168 },
] as const

type TimeRange = typeof TIME_RANGES[number]['value']

interface NetworkInterface {
  name: string
  addresses: Array<{ family: string; address: string; netmask?: string }>
  stats: { bytesSent: number; bytesRecv: number; packetsSent: number; packetsRecv: number; errin: number; errout: number; dropin: number; dropout: number }
  isUp: boolean
  speed: number
  mtu: number
}

interface NetworkConnection {
  fd: number
  family: number
  type: number
  laddr: string
  raddr: string
  status: string
  pid: number
}

function formatBytes(bytes: number): string {
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(2)} GB`
  if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(2)} MB`
  if (bytes >= 1e3) return `${(bytes / 1e3).toFixed(2)} KB`
  return `${bytes} B`
}

function formatSpeed(bps: number): string {
  if (bps >= 1e9) return `${(bps / 1e9).toFixed(1)} Gbps`
  if (bps >= 1e6) return `${(bps / 1e6).toFixed(1)} Mbps`
  if (bps >= 1e3) return `${(bps / 1e3).toFixed(1)} Kbps`
  return `${bps} bps`
}

export default function Network() {
  const { overview, networkHistory, loading, error, refresh } = useSystemMetrics()
  const [timeRange, setTimeRange] = useState<TimeRange>('1h')
  const [search, setSearch] = useState('')

  const interfaces = useMemo(() => overview?.network.interfaces || [], [overview])
  const connections = useMemo(() => overview?.network.connections || [], [overview])

  const filteredConnections = useMemo(() => {
    if (!search) return connections
    const lower = search.toLowerCase()
    return connections.filter(c =>
      c.laddr.toLowerCase().includes(lower) ||
      c.raddr.toLowerCase().includes(lower) ||
      c.status.toLowerCase().includes(lower) ||
      String(c.pid).includes(lower)
    )
  }, [connections, search])

  const filteredNetworkHistory = useMemo(() => {
    const points = TIME_RANGES.find(r => r.value === timeRange)?.points || 60
    return networkHistory.slice(-points)
  }, [networkHistory, timeRange])

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display-sm font-bold text-aegis-text-primary">Network</h1>
            <p className="text-body text-aegis-text-muted">Network interfaces, connections, and throughput</p>
          </div>
          <button className="btn-ghost p-2" aria-label="Refresh">
            <RefreshCw className="h-5 w-5 animate-spin" />
          </button>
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

  const totalUpload = overview?.network.bytesSent ?? 0
  const totalDownload = overview?.network.bytesRecv ?? 0
  const totalPacketsSent = overview?.network.packetsSent ?? 0
  const totalPacketsRecv = overview?.network.packetsRecv ?? 0

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-aegis-text-primary">Network</h1>
          <p className="text-body text-aegis-text-muted">Network interfaces, connections, and throughput</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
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
          title="Total Download"
          value={formatBytes(totalDownload)}
          icon={<ArrowDown className="h-5 w-5" />}
          iconColor="accent"
        />
        <MetricCard
          title="Total Upload"
          value={formatBytes(totalUpload)}
          icon={<ArrowUp className="h-5 w-5" />}
          iconColor="success"
        />
        <MetricCard
          title="Packets Received"
          value={totalPacketsRecv.toLocaleString()}
          icon={<Wifi className="h-5 w-5" />}
          iconColor="silver"
        />
        <MetricCard
          title="Packets Sent"
          value={totalPacketsSent.toLocaleString()}
          icon={<Wifi className="h-5 w-5" />}
          iconColor="silver"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <Card variant="default" padding="md" className="glass-card-hover">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-heading-sm font-semibold text-aegis-text-primary">Network Throughput</h3>
              <span className="badge badge-neutral">{timeRange}</span>
            </div>
            <LineChart
              data={filteredNetworkHistory}
              dataKey="download"
              color="accent"
              height={250}
              showArea
              showGrid
              showXAxis
            />
          </Card>

          <Card variant="default" padding="md" className="glass-card-hover">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-heading-sm font-semibold text-aegis-text-primary">Network Interfaces</h3>
              <span className="badge badge-neutral">{interfaces.length} interfaces</span>
            </div>
            <div className="space-y-3">
              {interfaces.map((iface) => (
                <div key={iface.name} className="glass-card-hover p-4 rounded-lg border border-aegis-border/50 hover:border-aegis-border-hover transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={cn('p-2 rounded-lg', iface.isUp ? 'bg-aegis-success/10' : 'bg-aegis-danger/10')}>
                        {iface.isUp ? <Wifi className="h-5 w-5 text-aegis-success" /> : <WifiOff className="h-5 w-5 text-aegis-danger" />}
                      </div>
                      <div>
                        <h4 className="text-body font-medium text-aegis-text-primary font-mono">{iface.name}</h4>
                        <p className="text-caption text-aegis-text-muted">{iface.isUp ? 'Up' : 'Down'} • MTU: {iface.mtu} • Speed: {formatSpeed(iface.speed)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-body-sm font-mono text-aegis-accent">↓ {formatBytes(iface.stats.bytesRecv)}</p>
                      <p className="text-body-sm font-mono text-aegis-success">↑ {formatBytes(iface.stats.bytesSent)}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-3 border-t border-aegis-border/50">
                    {iface.addresses.map((addr, i) => (
                      <div key={i} className="text-body-sm font-mono text-aegis-text-secondary">
                        <span className="text-aegis-text-muted">{addr.family}: </span>{addr.address}
                        {addr.netmask && <span className="text-aegis-text-muted ml-2">/{addr.netmask}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card variant="default" padding="md" className="glass-card-hover">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-heading-sm font-semibold text-aegis-text-primary">Active Connections</h3>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Filter..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="input w-48 pl-8"
                />
                <Search className="absolute h-4 w-4 text-aegis-text-muted ml-2" />
              </div>
            </div>
            <div className="table-container max-h-96 overflow-y-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th className="w-24">Proto</th>
                    <th className="w-40">Local</th>
                    <th className="w-40">Remote</th>
                    <th className="w-24">Status</th>
                    <th className="w-16">PID</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredConnections.slice(0, 50).map((conn, i) => (
                    <tr key={i}>
                      <td className="font-mono text-body-sm text-aegis-text-muted">{conn.type === 1 ? 'TCP' : 'UDP'}</td>
                      <td className="font-mono text-body-sm text-aegis-text-primary">{conn.laddr}</td>
                      <td className="font-mono text-body-sm text-aegis-text-secondary">{conn.raddr || '*'}</td>
                      <td>
                        <span className={cn('badge badge-neutral text-xs', conn.status === 'LISTEN' && 'badge-info')}>
                          {conn.status}
                        </span>
                      </td>
                      <td className="font-mono text-body-sm text-aegis-text-muted">{conn.pid}</td>
                    </tr>
                  ))}
                  {filteredConnections.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-aegis-text-muted">No connections found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          <Card variant="default" padding="md" className="glass-card-hover">
            <h3 className="text-heading-sm font-semibold text-aegis-text-primary mb-4">Network Quality</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-body-sm text-aegis-text-secondary">Latency (Google DNS)</span>
                <span className="text-body font-mono font-medium text-aegis-success">12.4 ms</span>
              </div>
              <div className="h-2 bg-aegis-bg-tertiary rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-aegis-success to-aegis-accent rounded-full" style={{ width: '85%' }} />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-body-sm text-aegis-text-secondary">Packet Loss</span>
                <span className="text-body font-mono font-medium text-aegis-success">0.0%</span>
              </div>
              <div className="h-2 bg-aegis-bg-tertiary rounded-full overflow-hidden">
                <div className="h-full bg-aegis-success rounded-full" style={{ width: '100%' }} />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-body-sm text-aegis-text-secondary">Jitter</span>
                <span className="text-body font-mono font-medium text-aegis-success">1.2 ms</span>
              </div>
              <div className="h-2 bg-aegis-bg-tertiary rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-aegis-success to-aegis-accent rounded-full" style={{ width: '90%' }} />
              </div>
            </div>
          </Card>

          <Card variant="default" padding="md" className="glass-card-hover">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-heading-sm font-semibold text-aegis-text-primary">Firewall Status</h3>
              <Shield className="h-5 w-5 text-aegis-accent" />
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-body-sm text-aegis-text-secondary">UFW Status</span>
                <span className="badge badge-success">Active</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-body-sm text-aegis-text-secondary">Default Policy</span>
                <span className="text-body-sm font-mono text-aegis-text-primary">Deny Incoming</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-body-sm text-aegis-text-secondary">Logging</span>
                <span className="badge badge-info">Enabled</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-body-sm text-aegis-text-secondary">Active Rules</span>
                <span className="text-body-sm font-mono text-aegis-text-primary">4</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}