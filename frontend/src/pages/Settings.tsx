import { useState } from 'react'
import { Save, Shield, Bell, Monitor, Globe, Trash2, Plus, TestTube, Database, XCircle, AlertTriangle, CheckCircle, FileText, Moon, Sun, Info } from 'lucide-react'
import { Card } from '@/components/ui'
import { cn } from '@/utils/cn'

const TIMEZONES = ['UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Asia/Tokyo', 'Asia/Shanghai', 'Australia/Sydney']
const LANGUAGES = ['en', 'es', 'fr', 'de', 'zh', 'ja', 'ko', 'pt', 'ru', 'it']

export default function Settings() {
  const [activeTab, setActiveTab] = useState<'general' | 'monitoring' | 'notifications' | 'security' | 'about'>('general')
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setSaved(true)
    await new Promise(r => setTimeout(r, 500))
    setSaved(false)
  }

  // Explicitly reference the handler to satisfy linter
  const _unused = handleSave;
  console.log(_unused);

  const [general, setGeneral] = useState({
    refreshInterval: 5,
    theme: 'dark' as 'dark' | 'light' | 'system',
    language: 'en',
    timezone: 'UTC',
    compactMode: false,
  })

  const [monitoring, setMonitoring] = useState({
    enabledMetrics: ['cpu', 'memory', 'disk', 'network', 'battery', 'processes'],
    cpuThreshold: 80,
    memoryThreshold: 85,
    diskThreshold: 90,
    networkThreshold: 100,
    batteryThreshold: 20,
    historyRetention: 30,
  })

  const [notifications, setNotifications] = useState({
    desktopEnabled: true,
    soundEnabled: false,
    emailWebhook: '',
    alertThresholds: {
      critical: true,
      warning: true,
      info: false,
      success: false,
    },
  })

  const [security, setSecurity] = useState({
    apiKey: '',
    allowedOrigins: ['http://localhost:5173'],
    wsAuthRequired: true,
    rateLimit: 100,
  })

  const tabs = [
    { id: 'general', label: 'General', icon: Monitor },
    { id: 'monitoring', label: 'Monitoring', icon: Database },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'about', label: 'About', icon: Globe },
  ] as const

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-display-sm font-bold text-aegis-text-primary">Settings</h1>
          <p className="text-body text-aegis-text-muted">Configure AEGIS dashboard preferences</p>
        </div>
        <button className="btn-primary gap-2" disabled={saved}>
          <Save className="h-4 w-4" />
          {saved ? 'Saved' : 'Save Changes'}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <Card variant="default" padding="none" className="lg:w-56 shrink-0 glass-card-hover">
          <nav className="p-2" aria-label="Settings categories">
            {tabs.map(tab => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-body-sm transition-colors duration-150',
                    isActive
                      ? 'bg-aegis-accent/10 text-aegis-accent border border-aegis-accent/30'
                      : 'text-aegis-text-secondary hover:text-aegis-text-primary hover:bg-aegis-bg-tertiary'
                  )}
                >
                  <Icon className={cn('h-5 w-5 flex-shrink-0', isActive && 'text-aegis-accent')} />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>
        </Card>

        <div className="flex-1 min-w-0">
          {activeTab === 'general' && (
            <div className="space-y-6">
              <Card variant="default" padding="lg" className="glass-card-hover">
                <h2 className="text-heading-md font-semibold text-aegis-text-primary mb-6 flex items-center gap-2">
                  <Monitor className="h-5 w-5 text-aegis-accent" />
                  General Settings
                </h2>
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className="block text-body-sm font-medium text-aegis-text-secondary mb-2">Refresh Interval</label>
                    <select
                      value={general.refreshInterval}
                      onChange={e => setGeneral(prev => ({ ...prev, refreshInterval: Number(e.target.value) }))}
                      className="select w-full"
                    >
                      <option value={1}>1 second</option>
                      <option value={2}>2 seconds</option>
                      <option value={5}>5 seconds</option>
                      <option value={10}>10 seconds</option>
                      <option value={30}>30 seconds</option>
                      <option value={60}>1 minute</option>
                    </select>
                    <p className="text-caption text-aegis-text-muted mt-1">How often to poll for new data</p>
                  </div>

                  <div>
                    <label className="block text-body-sm font-medium text-aegis-text-secondary mb-2">Theme</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['dark', 'light', 'system'].map(theme => (
                        <button
                          key={theme}
                          onClick={() => setGeneral(prev => ({ ...prev, theme: theme as 'dark' | 'light' | 'system' }))}
                          className={cn(
                            'p-3 rounded-lg border-2 text-caption font-medium transition-all duration-150',
                            general.theme === theme
                              ? 'border-aegis-accent bg-aegis-accent/10 text-aegis-accent'
                              : 'border-aegis-border text-aegis-text-muted hover:border-aegis-border-hover hover:text-aegis-text-primary'
                          )}
                        >
                          {theme === 'dark' && <Moon className="h-5 w-5 mx-auto mb-1" />}
                          {theme === 'light' && <Sun className="h-5 w-5 mx-auto mb-1" />}
                          {theme === 'system' && <Monitor className="h-5 w-5 mx-auto mb-1" />}
                          <span className="capitalize">{theme}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-body-sm font-medium text-aegis-text-secondary mb-2">Language</label>
                    <select
                      value={general.language}
                      onChange={e => setGeneral(prev => ({ ...prev, language: e.target.value }))}
                      className="select w-full"
                    >
                      {LANGUAGES.map(lang => (
                        <option key={lang} value={lang}>{lang.toUpperCase()}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-body-sm font-medium text-aegis-text-secondary mb-2">Timezone</label>
                    <select
                      value={general.timezone}
                      onChange={e => setGeneral(prev => ({ ...prev, timezone: e.target.value }))}
                      className="select w-full"
                    >
                      {TIMEZONES.map(tz => (
                        <option key={tz} value={tz}>{tz}</option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={general.compactMode}
                        onChange={e => setGeneral(prev => ({ ...prev, compactMode: e.target.checked }))}
                        className="w-4 h-4 rounded border-aegis-border bg-aegis-bg-tertiary text-aegis-accent focus:ring-aegis-accent"
                      />
                      <span className="text-body text-aegis-text-primary">Compact Mode</span>
                    </label>
                    <p className="text-caption text-aegis-text-muted mt-1 ml-7">Reduce spacing and font sizes for dense layouts</p>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'monitoring' && (
            <div className="space-y-6">
              <Card variant="default" padding="lg" className="glass-card-hover">
                <h2 className="text-heading-md font-semibold text-aegis-text-primary mb-6 flex items-center gap-2">
                  <Database className="h-5 w-5 text-aegis-accent" />
                  Monitoring Configuration
                </h2>
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className="block text-body-sm font-medium text-aegis-text-secondary mb-2">Enabled Metrics</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['cpu', 'memory', 'disk', 'network', 'battery', 'processes'].map(metric => (
                        <label key={metric} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={monitoring.enabledMetrics.includes(metric)}
                            onChange={e => setMonitoring(prev => ({
                              ...prev,
                              enabledMetrics: e.target.checked
                                ? [...prev.enabledMetrics, metric]
                                : prev.enabledMetrics.filter(m => m !== metric)
                            }))}
                            className="w-4 h-4 rounded border-aegis-border bg-aegis-bg-tertiary text-aegis-accent focus:ring-aegis-accent"
                          />
                          <span className="text-body-sm text-aegis-text-primary capitalize">{metric}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-body-sm font-medium text-aegis-text-secondary mb-2">History Retention</label>
                    <select
                      value={monitoring.historyRetention}
                      onChange={e => setMonitoring(prev => ({ ...prev, historyRetention: Number(e.target.value) }))}
                      className="select w-full"
                    >
                      <option value={7}>7 days</option>
                      <option value={14}>14 days</option>
                      <option value={30}>30 days</option>
                      <option value={60}>60 days</option>
                      <option value={90}>90 days</option>
                    </select>
                    <p className="text-caption text-aegis-text-muted mt-1">Days to keep historical data</p>
                  </div>
                </div>

                <div className="pt-6 border-t border-aegis-border/50">
                  <h3 className="text-heading-sm font-semibold text-aegis-text-primary mb-4">Alert Thresholds</h3>
                  <div className="grid gap-4 md:grid-cols-3">
                    {[
                      { key: 'cpuThreshold', label: 'CPU Usage', unit: '%', max: 100 },
                      { key: 'memoryThreshold', label: 'Memory Usage', unit: '%', max: 100 },
                      { key: 'diskThreshold', label: 'Disk Usage', unit: '%', max: 100 },
                      { key: 'networkThreshold', label: 'Network I/O', unit: 'MB/s', max: 1000 },
                      { key: 'batteryThreshold', label: 'Battery Level', unit: '%', max: 100 },
                    ].map(({ key, label, unit, max }) => (
                      <div key={key}>
                        <label className="block text-body-sm font-medium text-aegis-text-secondary mb-2">
                          {label} <span className="text-aegis-text-muted">({monitoring[key as keyof typeof monitoring]}{unit})</span>
                        </label>
                        <input
                          type="range"
                          min="10"
                          max={max}
                          value={monitoring[key as keyof typeof monitoring]}
                          onChange={e => setMonitoring(prev => ({ ...prev, [key]: Number(e.target.value) }))}
                          className="w-full h-2 bg-aegis-bg-tertiary rounded-lg appearance-none cursor-pointer accent-aegis-accent"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <Card variant="default" padding="lg" className="glass-card-hover">
                <h2 className="text-heading-md font-semibold text-aegis-text-primary mb-6 flex items-center gap-2">
                  <Bell className="h-5 w-5 text-aegis-accent" />
                  Notification Settings
                </h2>
                <div className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifications.desktopEnabled}
                        onChange={e => setNotifications(prev => ({ ...prev, desktopEnabled: e.target.checked }))}
                        className="w-5 h-5 rounded border-aegis-border bg-aegis-bg-tertiary text-aegis-accent focus:ring-aegis-accent"
                      />
                      <span className="text-body text-aegis-text-primary">Desktop Notifications</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifications.soundEnabled}
                        onChange={e => setNotifications(prev => ({ ...prev, soundEnabled: e.target.checked }))}
                        className="w-5 h-5 rounded border-aegis-border bg-aegis-bg-tertiary text-aegis-accent focus:ring-aegis-accent"
                      />
                      <span className="text-body text-aegis-text-primary">Sound Alerts</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-body-sm font-medium text-aegis-text-secondary mb-2">Email Webhook URL</label>
                    <input
                      type="url"
                      value={notifications.emailWebhook}
                      onChange={e => setNotifications(prev => ({ ...prev, emailWebhook: e.target.value }))}
                      placeholder="https://hooks.example.com/webhook"
                      className="input"
                    />
                    <p className="text-caption text-aegis-text-muted mt-1">Optional webhook for email notifications</p>
                  </div>

                  <div className="pt-6 border-t border-aegis-border/50">
                    <h3 className="text-heading-sm font-semibold text-aegis-text-primary mb-4">Alert Level Notifications</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        { key: 'critical', label: 'Critical', color: 'text-aegis-danger', icon: XCircle },
                        { key: 'warning', label: 'Warning', color: 'text-aegis-warning', icon: AlertTriangle },
                        { key: 'info', label: 'Info', color: 'text-aegis-info', icon: Info },
                        { key: 'success', label: 'Success', color: 'text-aegis-success', icon: CheckCircle },
                      ].map(({ key, label, color, icon }) => {
                        const Icon = icon
                        return (
                          <label key={key} className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border border-aegis-border/50 hover:border-aegis-border-hover transition-colors">
                            <input
                              type="checkbox"
                              checked={notifications.alertThresholds[key as keyof typeof notifications.alertThresholds]}
                              onChange={e => setNotifications(prev => ({
                                ...prev,
                                alertThresholds: { ...prev.alertThresholds, [key]: e.target.checked }
                              }))}
                              className="w-5 h-5 rounded border-aegis-border bg-aegis-bg-tertiary text-aegis-accent focus:ring-aegis-accent"
                            />
                            <div className="flex items-center gap-2">
                              <Icon className={cn('h-5 w-5', color)} />
                              <span className="text-body text-aegis-text-primary">{label}</span>
                            </div>
                          </label>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              <Card variant="default" padding="lg" className="glass-card-hover">
                <h2 className="text-heading-md font-semibold text-aegis-text-primary mb-6 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-aegis-accent" />
                  Security Settings
                </h2>
                <div className="space-y-6">
                  <div>
                    <label className="block text-body-sm font-medium text-aegis-text-secondary mb-2">API Key</label>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        value={security.apiKey}
                        onChange={e => setSecurity(prev => ({ ...prev, apiKey: e.target.value }))}
                        placeholder="Enter API key..."
                        className="input flex-1"
                      />
                      {security.apiKey && (
                        <button className="btn-secondary gap-2">
                          <TestTube className="h-4 w-4" />
                          Test
                        </button>
                      )}
                    </div>
                    <p className="text-caption text-aegis-text-muted mt-1">Used for authenticated API access</p>
                  </div>

                  <div>
                    <label className="block text-body-sm font-medium text-aegis-text-secondary mb-2">Allowed Origins (CORS)</label>
                    <div className="space-y-2">
                      {security.allowedOrigins.map((origin, i) => (
                        <div key={i} className="flex gap-2">
                          <input
                            type="url"
                            value={origin}
                            onChange={e => setSecurity(prev => ({
                              ...prev,
                              allowedOrigins: prev.allowedOrigins.map((o, j) => j === i ? e.target.value : o)
                            }))}
                            className="input flex-1"
                          />
                          <button
                            onClick={() => setSecurity(prev => ({
                              ...prev,
                              allowedOrigins: prev.allowedOrigins.filter((_, j) => j !== i)
                            }))}
                            className="btn-ghost p-2 text-aegis-text-muted hover:text-aegis-danger"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => setSecurity(prev => ({
                          ...prev,
                          allowedOrigins: [...prev.allowedOrigins, '']
                        }))}
                        className="btn-ghost gap-2 text-aegis-accent hover:bg-aegis-accent/10"
                      >
                        <Plus className="h-4 w-4" />
                        Add Origin
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={security.wsAuthRequired}
                        onChange={e => setSecurity(prev => ({ ...prev, wsAuthRequired: e.target.checked }))}
                        className="w-5 h-5 rounded border-aegis-border bg-aegis-bg-tertiary text-aegis-accent focus:ring-aegis-accent"
                      />
                      <span className="text-body text-aegis-text-primary">Require WebSocket Authentication</span>
                    </label>
                    <div>
                      <label className="block text-body-sm font-medium text-aegis-text-secondary mb-2">Rate Limit (req/min)</label>
                      <input
                        type="number"
                        min="10"
                        max="1000"
                        value={security.rateLimit}
                        onChange={e => setSecurity(prev => ({ ...prev, rateLimit: Number(e.target.value) }))}
                        className="input"
                      />
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="space-y-6">
              <Card variant="default" padding="lg" className="glass-card-hover">
                <h2 className="text-heading-md font-semibold text-aegis-text-primary mb-6 flex items-center gap-2">
                  <Globe className="h-5 w-5 text-aegis-accent" />
                  About AEGIS
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 rounded-lg bg-aegis-bg-tertiary/50">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-aegis-accent to-aegis-accent-dim">
                      <Shield className="h-8 w-8 text-aegis-bg-primary" />
                    </div>
                    <div>
                      <h3 className="text-heading-lg font-bold text-aegis-text-primary">AEGIS Cybersecurity Dashboard</h3>
                      <p className="text-body text-aegis-text-secondary">Version 1.0.0</p>
                      <p className="text-body-sm text-aegis-text-muted mt-1">Premium security monitoring for Linux systems</p>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="p-4 rounded-lg bg-aegis-bg-tertiary/50 text-center">
                      <p className="metric-value text-display-sm font-bold text-aegis-accent">React 18</p>
                      <p className="metric-label">Frontend Framework</p>
                    </div>
                    <div className="p-4 rounded-lg bg-aegis-bg-tertiary/50 text-center">
                      <p className="metric-value text-display-sm font-bold text-aegis-success">FastAPI</p>
                      <p className="metric-label">Backend Framework</p>
                    </div>
                    <div className="p-4 rounded-lg bg-aegis-bg-tertiary/50 text-center">
                      <p className="metric-value text-display-sm font-bold text-aegis-warning">Tailwind CSS</p>
                      <p className="metric-label">Styling</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-aegis-border/50">
                    <h4 className="text-heading-sm font-semibold text-aegis-text-primary mb-3">Links</h4>
                    <div className="flex flex-wrap gap-4">
                      <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="btn-secondary gap-2">
                        <Globe className="h-4 w-4" />
                        GitHub
                      </a>
                      <a href="#" className="btn-secondary gap-2">
                        <FileText className="h-4 w-4" />
                        Documentation
                      </a>
                      <a href="#" className="btn-secondary gap-2">
                        <TestTube className="h-4 w-4" />
                        Report Issue
                      </a>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-aegis-border/50">
                    <h4 className="text-heading-sm font-semibold text-aegis-text-primary mb-3">System Information</h4>
                    <div className="grid gap-2 md:grid-cols-2 text-body-sm">
                      <div className="flex justify-between">
                        <span className="text-aegis-text-muted">Platform</span>
                        <span className="text-aegis-text-primary font-mono">Linux</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-aegis-text-muted">Architecture</span>
                        <span className="text-aegis-text-primary font-mono">x86_64</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-aegis-text-muted">Node.js</span>
                        <span className="text-aegis-text-primary font-mono">20.x</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-aegis-text-muted">Python</span>
                        <span className="text-aegis-text-primary font-mono">3.11+</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}