import { useState } from 'react'
import { FileText, Download, Trash2, Clock, Calendar, CheckCircle, XCircle, AlertTriangle, RefreshCw, Plus, Settings } from 'lucide-react'
import { Card } from '@/components/ui'
import { reportsService } from '@/services'
import type { ReportInfo } from '@/types/api'
import { cn } from '@/utils/cn'
import { formatDistanceToNow } from 'date-fns'

const REPORT_SECTIONS = [
  { id: 'overview', label: 'System Overview' },
  { id: 'cpu', label: 'CPU Metrics' },
  { id: 'memory', label: 'Memory Metrics' },
  { id: 'disk', label: 'Disk Metrics' },
  { id: 'network', label: 'Network Metrics' },
  { id: 'battery', label: 'Battery Health' },
  { id: 'processes', label: 'Process List' },
  { id: 'security', label: 'Security Overview' },
  { id: 'firewall', label: 'Firewall Rules' },
  { id: 'ssh', label: 'SSH Status' },
  { id: 'updates', label: 'Security Updates' },
  { id: 'audit', label: 'System Audit' },
] as const

const TIME_RANGES = [
  { value: '1h', label: 'Last Hour' },
  { value: '6h', label: 'Last 6 Hours' },
  { value: '24h', label: 'Last 24 Hours' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
] as const

export default function Reports() {
  const [reports, setReports] = useState<ReportInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [showGenerator, setShowGenerator] = useState(false)
  const [formData, setFormData] = useState<{
    timeRange: typeof TIME_RANGES[number]['value']
    sections: string[]
    format: 'pdf' | 'json' | 'csv'
  }>({
    timeRange: '24h',
    sections: ['overview', 'cpu', 'memory', 'disk', 'network', 'security'],
    format: 'pdf',
  })

  const fetchReports = async () => {
    setLoading(true)
    try {
      const data = await reportsService.getReports()
      setReports(data)
    } catch (e) {
      console.error('Failed to fetch reports:', e)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const newReport = await reportsService.generateReport({
        timeRange: formData.timeRange,
        sections: formData.sections as any,
        format: formData.format,
      })
      setReports(prev => [newReport, ...prev])
      setShowGenerator(false)
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to generate report')
    } finally {
      setGenerating(false)
    }
  }

  const handleDownload = async (id: string) => {
    try {
      await reportsService.downloadReport(id)
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to download report')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this report?')) return
    try {
      await reportsService.deleteReport(id)
      setReports(prev => prev.filter(r => r.id !== id))
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to delete report')
    }
  }

  const toggleSection = (section: string) => {
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.includes(section)
        ? prev.sections.filter(s => s !== section)
        : [...prev.sections, section]
    }))
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display-sm font-bold text-aegis-text-primary">Reports</h1>
            <p className="text-body text-aegis-text-muted">Generate and manage system reports</p>
          </div>
          <button className="btn-ghost p-2" aria-label="Refresh">
            <RefreshCw className="h-5 w-5 animate-spin" />
          </button>
        </div>
        <Card variant="default" padding="none"><div className="p-6"><div className="skeleton h-96" /></div></Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-aegis-text-primary">Reports</h1>
          <p className="text-body text-aegis-text-muted">Generate and manage system reports</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowGenerator(true)} className="btn-primary gap-2">
            <Plus className="h-4 w-4" />
            Generate Report
          </button>
          <button onClick={fetchReports} className="btn-ghost p-2" aria-label="Refresh">
            <RefreshCw className="h-5 w-5" />
          </button>
        </div>
      </div>

      {showGenerator && (
        <Card variant="default" padding="lg" className="glass-card-hover animate-slide-down">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-heading-lg font-semibold text-aegis-text-primary">Generate New Report</h2>
            <button onClick={() => setShowGenerator(false)} className="btn-ghost p-2">
              <XCircle className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <label className="block text-body-sm font-medium text-aegis-text-secondary mb-2">Time Range</label>
              <select
                value={formData.timeRange}
                onChange={e => setFormData(prev => ({ ...prev, timeRange: e.target.value as typeof TIME_RANGES[number]['value'] }))}
                className="select w-full"
              >
                {TIME_RANGES.map(range => (
                  <option key={range.value} value={range.value}>{range.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-body-sm font-medium text-aegis-text-secondary mb-2">Format</label>
              <select
                value={formData.format}
                onChange={e => setFormData(prev => ({ ...prev, format: e.target.value as 'pdf' | 'json' | 'csv' }))}
                className="select w-full"
              >
                <option value="pdf">PDF Document</option>
                <option value="json">JSON Data</option>
                <option value="csv">CSV Export</option>
              </select>
            </div>

            <div>
              <label className="block text-body-sm font-medium text-aegis-text-secondary mb-2">Sections</label>
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {REPORT_SECTIONS.map(section => (
                  <label key={section.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.sections.includes(section.id)}
                      onChange={() => toggleSection(section.id)}
                      className="w-4 h-4 rounded border-aegis-border bg-aegis-bg-tertiary text-aegis-accent focus:ring-aegis-accent"
                    />
                    <span className="text-body-sm text-aegis-text-primary">{section.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-aegis-border/50">
            <button onClick={() => setShowGenerator(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleGenerate} disabled={generating} className="btn-primary gap-2">
              {generating ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4" />
                  Generate Report
                </>
              )}
            </button>
          </div>
        </Card>
      )}

      <Card variant="default" padding="none">
        <div className="table-container overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th className="w-48">Name</th>
                <th className="w-32">Format</th>
                <th className="w-24">Size</th>
                <th className="w-32">Time Range</th>
                <th className="w-40">Sections</th>
                <th className="w-40">Created</th>
                <th className="w-24">Status</th>
                <th className="w-32">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-aegis-text-muted">
                    No reports generated yet
                  </td>
                </tr>
              ) : (
                reports.map((report) => (
                  <tr key={report.id}>
                    <td className="font-medium text-aegis-text-primary">{report.name}</td>
                    <td className="font-mono text-body-sm text-aegis-text-secondary uppercase">{report.format}</td>
                    <td className="font-mono text-body-sm text-aegis-text-muted">
                      {report.size >= 1e6 ? `${(report.size / 1e6).toFixed(1)} MB` : `${(report.size / 1e3).toFixed(1)} KB`}
                    </td>
                    <td className="badge badge-neutral">{report.timeRange}</td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {report.sections.slice(0, 3).map(s => (
                          <span key={s} className="badge badge-neutral text-xs">{s}</span>
                        ))}
                        {report.sections.length > 3 && (
                          <span className="badge badge-neutral text-xs">+{report.sections.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="text-body-sm text-aegis-text-muted">
                      {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}
                    </td>
                    <td>
                      <span className={cn('badge', report.status === 'completed' && 'badge-success', report.status === 'pending' && 'badge-warning', report.status === 'failed' && 'badge-danger')}>
                        {report.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button onClick={() => handleDownload(report.id)} className="btn-ghost p-1.5 text-aegis-text-muted hover:text-aegis-accent" aria-label="Download">
                          <Download className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(report.id)} className="btn-ghost p-1.5 text-aegis-text-muted hover:text-aegis-danger" aria-label="Delete">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card variant="default" padding="md" className="glass-card-hover">
        <h3 className="text-heading-sm font-semibold text-aegis-text-primary mb-4">Scheduled Reports</h3>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th className="w-32">Schedule</th>
                <th className="w-32">Format</th>
                <th className="w-40">Sections</th>
                <th className="w-20">Status</th>
                <th className="w-24">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="font-medium text-aegis-text-primary">Daily Summary</td>
                <td className="font-mono text-body-sm">0 6 * * * (Daily 6:00 AM)</td>
                <td className="font-mono text-body-sm text-aegis-text-secondary uppercase">pdf</td>
                <td><span className="badge badge-neutral">overview, cpu, memory, disk, network</span></td>
                <td><span className="badge badge-success">Enabled</span></td>
                <td><button className="btn-ghost p-1.5 text-aegis-text-muted hover:text-aegis-accent"><Settings className="h-4 w-4" /></button></td>
              </tr>
              <tr>
                <td className="font-medium text-aegis-text-primary">Weekly Security</td>
                <td className="font-mono text-body-sm">0 6 * * 1 (Monday 6:00 AM)</td>
                <td className="font-mono text-body-sm text-aegis-text-secondary uppercase">pdf</td>
                <td><span className="badge badge-neutral">security, firewall, ssh, updates, audit</span></td>
                <td><span className="badge badge-success">Enabled</span></td>
                <td><button className="btn-ghost p-1.5 text-aegis-text-muted hover:text-aegis-accent"><Settings className="h-4 w-4" /></button></td>
              </tr>
              <tr>
                <td className="font-medium text-aegis-text-primary">Monthly Full</td>
                <td className="font-mono text-body-sm">0 6 1 * * (1st of month 6:00 AM)</td>
                <td className="font-mono text-body-sm text-aegis-text-secondary uppercase">pdf</td>
                <td><span className="badge badge-neutral">All sections</span></td>
                <td><span className="badge badge-neutral">Disabled</span></td>
                <td><button className="btn-ghost p-1.5 text-aegis-text-muted hover:text-aegis-accent"><Settings className="h-4 w-4" /></button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}