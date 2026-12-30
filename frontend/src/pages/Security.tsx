import { useState } from 'react'
import { Shield, ShieldCheck, ShieldAlert, Key, Lock, Unlock, AlertTriangle, CheckCircle, XCircle, Info, RefreshCw, ChevronDown, ChevronUp, ExternalLink, Download } from 'lucide-react'
import { Card } from '@/components/ui'
import { CircularProgress, BarChart } from '@/components/charts'
import { AlertFeed } from '@/components/dashboard'
import { useSecurityOverview, useSecurityAlerts, useAudit } from '@/hooks'
import type { FirewallRule, SecurityUpdate, OpenPort, AuditCategory, AuditCheck } from '@/types/security'
import { cn } from '@/utils/cn'

const SEVERITY_COLORS = {
  critical: { badge: 'badge-danger', icon: XCircle, color: 'text-aegis-danger' },
  high: { badge: 'badge-danger', icon: AlertTriangle, color: 'text-aegis-danger' },
  medium: { badge: 'badge-warning', icon: AlertTriangle, color: 'text-aegis-warning' },
  low: { badge: 'badge-info', icon: Info, color: 'text-aegis-info' },
}

const CHECK_STATUS = {
  pass: { icon: CheckCircle, color: 'text-aegis-success', label: 'Pass' },
  fail: { icon: XCircle, color: 'text-aegis-danger', label: 'Fail' },
  warning: { icon: AlertTriangle, color: 'text-aegis-warning', label: 'Warning' },
  skip: { icon: Info, color: 'text-aegis-text-muted', label: 'Skip' },
}

export default function Security() {
  const { overview, loading, error, refresh } = useSecurityOverview()
  const { alerts, loading: alertsLoading, acknowledge, dismiss } = useSecurityAlerts()
  const { audit, loading: auditLoading } = useAudit()
  const [expandedCategories, setExpandedCategories] = useState<string[]>([])
  const [firewallExpanded, setFirewallExpanded] = useState(false)
  const [sshExpanded, setSshExpanded] = useState(false)

  const toggleCategory = (name: string) => {
    setExpandedCategories(prev => prev.includes(name) ? prev.filter(c => c !== name) : [...prev, name])
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display-sm font-bold text-aegis-text-primary">Security</h1>
            <p className="text-body text-aegis-text-muted">Firewall, SSH, updates, and system audit</p>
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

  const firewall = overview?.firewall
  const ssh = overview?.ssh
  const openPorts = overview?.openPorts || []
  const updates = overview?.updates || []
  const auditScore = overview?.auditScore ?? 0

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-aegis-text-primary">Security</h1>
          <p className="text-body text-aegis-text-muted">Firewall, SSH, updates, and system audit</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary gap-2">
            <Download className="h-4 w-4" />
            Export Report
          </button>
          <button onClick={refresh} className="btn-ghost p-2" aria-label="Refresh data">
            <RefreshCw className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        <Card variant="elevated" padding="lg" className="relative overflow-hidden">
          <div className="absolute inset-0 radial-glow" aria-hidden="true" />
          <div className="relative flex flex-col items-center text-center">
            <CircularProgress
              value={auditScore}
              size={140}
              strokeWidth={8}
              color={auditScore >= 80 ? 'success' : auditScore >= 60 ? 'accent' : auditScore >= 40 ? 'warning' : 'danger'}
              label="Audit Score"
              subLabel={auditScore >= 80 ? 'Secure' : auditScore >= 60 ? 'Good' : 'Needs Work'}
            />
            <div className="mt-4 flex items-center justify-center gap-4 text-caption text-aegis-text-muted">
              <span className="flex items-center gap-1"><CheckCircle className="h-3.5 w-3.5 text-aegis-success" />{audit?.passed ?? 0} Pass</span>
              <span className="flex items-center gap-1"><XCircle className="h-3.5 w-3.5 text-aegis-danger" />{audit?.failed ?? 0} Fail</span>
              <span className="flex items-center gap-1"><AlertTriangle className="h-3.5 w-3.5 text-aegis-warning" />{audit?.warnings ?? 0} Warn</span>
            </div>
          </div>
        </Card>

        <Card variant="default" padding="md" className="glass-card-hover">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-aegis-accent/10 text-aegis-accent"><ShieldCheck className="h-5 w-5" /></div>
            <div>
              <p className="metric-label">Firewall</p>
              <p className="text-heading-md font-bold text-aegis-text-primary">{firewall?.active ? 'Active' : 'Inactive'}</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-aegis-text-muted">Backend</span>
              <span className="font-mono text-aegis-text-primary capitalize">{firewall?.backend}</span>
            </div>
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-aegis-text-muted">Default Policy</span>
              <span className={cn('badge', firewall?.defaultPolicy === 'deny' ? 'badge-success' : 'badge-warning')}>
                {firewall?.defaultPolicy}
              </span>
            </div>
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-aegis-text-muted">Logging</span>
              <span className={cn('badge', firewall?.logging ? 'badge-success' : 'badge-danger')}>
                {firewall?.logging ? 'Enabled' : 'Disabled'}
              </span>
            </div>
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-aegis-text-muted">Active Rules</span>
              <span className="font-mono text-aegis-text-primary">{firewall?.rules.length}</span>
            </div>
          </div>
        </Card>

        <Card variant="default" padding="md" className="glass-card-hover">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-aegis-success/10 text-aegis-success"><Lock className="h-5 w-5" /></div>
            <div>
              <p className="metric-label">SSH</p>
              <p className="text-heading-md font-bold text-aegis-text-primary">{ssh?.running ? 'Running' : 'Stopped'}</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-aegis-text-muted">Port</span>
              <span className="font-mono text-aegis-text-primary">{ssh?.config.port}</span>
            </div>
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-aegis-text-muted">Root Login</span>
              <span className={cn('badge', ssh?.config.permitRootLogin ? 'badge-danger' : 'badge-success')}>
                {ssh?.config.permitRootLogin ? 'Enabled' : 'Disabled'}
              </span>
            </div>
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-aegis-text-muted">Password Auth</span>
              <span className={cn('badge', ssh?.config.passwordAuthentication ? 'badge-danger' : 'badge-success')}>
                {ssh?.config.passwordAuthentication ? 'Enabled' : 'Disabled'}
              </span>
            </div>
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-aegis-text-muted">Failed Logins (24h)</span>
              <span className="font-mono text-aegis-text-primary">{ssh?.failedLogins.length}</span>
            </div>
          </div>
        </Card>

        <Card variant="default" padding="md" className="glass-card-hover">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-aegis-warning/10 text-aegis-warning"><AlertTriangle className="h-5 w-5" /></div>
            <div>
              <p className="metric-label">Updates</p>
              <p className="text-heading-md font-bold text-aegis-text-primary">{updates.length} Pending</p>
            </div>
          </div>
          <div className="space-y-2">
            {updates.slice(0, 3).map((update, i) => (
              <div key={i} className="flex items-center justify-between text-body-sm">
                <span className="text-aegis-text-muted truncate pr-2">{update.package}</span>
                <span className={cn('badge badge-neutral', update.severity === 'critical' && 'badge-danger', update.severity === 'high' && 'badge-danger', update.severity === 'medium' && 'badge-warning')}>
                  {update.severity}
                </span>
              </div>
            ))}
            {updates.length > 3 && (
              <p className="text-caption text-aegis-text-muted text-center">+{updates.length - 3} more</p>
            )}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card variant="default" padding="md" className="glass-card-hover">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-heading-sm font-semibold text-aegis-text-primary flex items-center gap-2">
              <Shield className="h-5 w-5 text-aegis-accent" />
              Firewall Rules
            </h3>
            <button
              onClick={() => setFirewallExpanded(!firewallExpanded)}
              className="btn-ghost p-1.5 text-caption"
            >
              {firewallExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th className="w-20">Action</th>
                  <th className="w-16">Direction</th>
                  <th className="w-16">Protocol</th>
                  <th className="w-20">Port</th>
                  <th>Source</th>
                  <th>Enabled</th>
                </tr>
              </thead>
              <tbody>
                {firewall?.rules.slice(0, firewallExpanded ? undefined : 5).map((rule, i) => (
                  <tr key={i}>
                    <td><span className={cn('badge badge-neutral', rule.action === 'allow' && 'badge-success', rule.action === 'deny' && 'badge-danger', rule.action === 'reject' && 'badge-warning')}>{rule.action}</span></td>
                    <td className="font-mono text-body-sm">{rule.direction}</td>
                    <td className="font-mono text-body-sm text-aegis-text-muted">{rule.protocol.toUpperCase()}</td>
                    <td className="font-mono text-body-sm">{rule.port?.toString() || 'Any'}</td>
                    <td className="font-mono text-body-sm text-aegis-text-secondary">{rule.source || 'Any'}</td>
                    <td><span className={cn('badge badge-neutral', rule.enabled ? 'badge-success' : 'badge-danger')}>{rule.enabled ? 'Yes' : 'No'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {firewall && firewall.rules.length > 5 && !firewallExpanded && (
            <p className="text-caption text-aegis-text-muted text-center mt-2">+{firewall.rules.length - 5} more rules</p>
          )}
        </Card>

        <Card variant="default" padding="md" className="glass-card-hover">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-heading-sm font-semibold text-aegis-text-primary flex items-center gap-2">
              <Key className="h-5 w-5 text-aegis-accent" />
              Open Ports
            </h3>
            <span className="badge badge-neutral">{openPorts.length} ports</span>
          </div>
          <div className="table-container max-h-96 overflow-y-auto">
            <table className="table">
              <thead>
                <tr>
                  <th className="w-16">Port</th>
                  <th className="w-16">Proto</th>
                  <th className="w-24">Process</th>
                  <th className="w-16">PID</th>
                  <th>State</th>
                </tr>
              </thead>
              <tbody>
                {openPorts.slice(0, 10).map((port, i) => (
                  <tr key={i}>
                    <td className="font-mono text-body font-medium">{port.port}</td>
                    <td className="font-mono text-body-sm text-aegis-text-muted">{port.protocol.toUpperCase()}</td>
                    <td className="font-mono text-body-sm text-aegis-text-primary">{port.process}</td>
                    <td className="font-mono text-body-sm">{port.pid}</td>
                    <td><span className="badge badge-info">{port.state}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card variant="default" padding="md" className="glass-card-hover lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-heading-sm font-semibold text-aegis-text-primary flex items-center gap-2">
              <Unlock className="h-5 w-5 text-aegis-accent" />
              Security Updates
            </h3>
            <span className="badge badge-warning">{updates.length} pending</span>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Package</th>
                  <th className="w-32">Current</th>
                  <th className="w-32">New</th>
                  <th className="w-24">Severity</th>
                  <th className="w-20">Type</th>
                  <th className="w-20">Reboot</th>
                </tr>
              </thead>
              <tbody>
                {updates.map((update, i) => (
                  <tr key={i}>
                    <td className="font-mono text-body-sm text-aegis-text-primary">{update.package}</td>
                    <td className="font-mono text-body-sm text-aegis-text-muted">{update.currentVersion}</td>
                    <td className="font-mono text-body-sm text-aegis-accent">{update.newVersion}</td>
                    <td><span className={cn('badge', update.severity === 'critical' && 'badge-danger', update.severity === 'high' && 'badge-danger', update.severity === 'medium' && 'badge-warning', update.severity === 'low' && 'badge-info')}>{update.severity}</span></td>
                    <td className="text-body-sm capitalize">{update.type}</td>
                    <td><span className={cn('badge badge-neutral', update.rebootRequired && 'badge-warning')}>{update.rebootRequired ? 'Yes' : 'No'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <Card variant="default" padding="none" className="glass-card-hover">
        <div className="px-6 py-4 border-b border-aegis-border/50 flex items-center justify-between">
          <h3 className="text-heading-sm font-semibold text-aegis-text-primary flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-aegis-accent" />
            System Audit Details
          </h3>
          {audit && (
            <span className="badge badge-neutral">{audit.passed + audit.failed + audit.warnings} checks</span>
          )}
        </div>
        <div className="divide-y divide-aegis-border/50">
          {audit?.categories.map((category) => {
            const isExpanded = expandedCategories.includes(category.name)
            const passCount = category.checks.filter(c => c.status === 'pass').length
            const failCount = category.checks.filter(c => c.status === 'fail').length
            const warnCount = category.checks.filter(c => c.status === 'warning').length

            return (
              <div key={category.name}>
                <button
                  onClick={() => toggleCategory(category.name)}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-aegis-bg-tertiary/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={cn('p-2 rounded-lg', category.score === category.maxScore ? 'bg-aegis-success/10' : failCount > 0 ? 'bg-aegis-danger/10' : 'bg-aegis-warning/10')}>
                      {category.score === category.maxScore ? <CheckCircle className="h-5 w-5 text-aegis-success" /> : failCount > 0 ? <XCircle className="h-5 w-5 text-aegis-danger" /> : <AlertTriangle className="h-5 w-5 text-aegis-warning" />}
                    </div>
                    <div>
                      <h4 className="text-body font-medium text-aegis-text-primary">{category.name}</h4>
                      <p className="text-caption text-aegis-text-muted">{passCount} pass • {failCount} fail • {warnCount} warn</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <CircularProgress value={(category.score / category.maxScore) * 100} size={48} strokeWidth={4} color={category.score === category.maxScore ? 'success' : failCount > 0 ? 'danger' : 'warning'} showValue={false} animated={false} />
                    <span className="text-heading-sm font-bold text-aegis-text-primary">{category.score}/{category.maxScore}</span>
                    <ChevronDown className={cn('h-5 w-5 text-aegis-text-muted transition-transform', isExpanded && 'rotate-180')} />
                  </div>
                </button>
                {isExpanded && (
                  <div className="px-6 pb-4 bg-aegis-bg-tertiary/30 animate-slide-down">
                    <div className="divide-y divide-aegis-border/50">
                      {category.checks.map((check, i) => {
                        const status = CHECK_STATUS[check.status]
                        const Icon = status.icon
                        return (
                          <div key={i} className="px-4 py-3 flex items-start gap-3 hover:bg-aegis-bg-card/50 rounded-lg mx-2">
                            <div className={cn('flex-shrink-0 p-1.5 rounded-lg mt-0.5', check.status === 'pass' ? 'bg-aegis-success/10' : check.status === 'fail' ? 'bg-aegis-danger/10' : check.status === 'warning' ? 'bg-aegis-warning/10' : 'bg-aegis-bg-card')}>
                              <Icon className={cn('h-4 w-4', status.color)} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <h5 className="text-body-sm font-medium text-aegis-text-primary">{check.title}</h5>
                                <span className={cn('badge badge-neutral text-xs', check.status === 'pass' && 'badge-success', check.status === 'fail' && 'badge-danger', check.status === 'warning' && 'badge-warning')}>
                                  {status.label}
                                </span>
                              </div>
                              <p className="text-caption text-aegis-text-muted mt-1">{check.description}</p>
                              {check.remediation && (
                                <p className="text-caption text-aegis-accent mt-2 flex items-center gap-1">
                                  <ExternalLink className="h-3 w-3" />
                                  {check.remediation}
                                </p>
                              )}
                            </div>
                            <span className={cn('badge badge-neutral text-xs', SEVERITY_COLORS[check.severity].badge)}>
                              {check.severity}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </Card>

      <AlertFeed alerts={alerts} maxItems={10} onDismiss={dismiss} onAcknowledge={acknowledge} />
    </div>
  )
}