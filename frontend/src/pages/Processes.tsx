import { useState } from 'react'
import { Search, Filter, ChevronUp, ChevronDown, RefreshCw, Cpu, MemoryStick, Activity, X } from 'lucide-react'
import { Card } from '@/components/ui'
import { ProcessTable } from '@/components/dashboard'
import { useProcesses } from '@/hooks'
import { cn } from '@/utils/cn'

export default function Processes() {
  const { processes, loading, error, refresh, killProcess } = useProcesses()
  const [search, setSearch] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [cpuFilter, setCpuFilter] = useState<number | ''>('')
  const [memFilter, setMemFilter] = useState<number | ''>('')

  const filteredProcesses = processes.filter(p => {
    if (search) {
      const lower = search.toLowerCase()
      if (!p.name.toLowerCase().includes(lower) &&
          !p.cmdline.toLowerCase().includes(lower) &&
          !p.username.toLowerCase().includes(lower) &&
          !String(p.pid).includes(lower)) {
        return false
      }
    }
    if (cpuFilter !== '' && p.cpuPercent < cpuFilter) return false
    if (memFilter !== '' && p.memoryPercent < memFilter) return false
    return true
  })

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display-sm font-bold text-aegis-text-primary">Processes</h1>
            <p className="text-body text-aegis-text-muted">Running processes and resource usage</p>
          </div>
          <button className="btn-ghost p-2" aria-label="Refresh">
            <RefreshCw className="h-5 w-5 animate-spin" />
          </button>
        </div>
        <Card variant="default" padding="none">
          <div className="p-6"><div className="skeleton h-96" /></div>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="glass-card p-8 text-center">
        <h2 className="text-heading-lg font-semibold text-aegis-text-primary mb-2">Failed to load processes</h2>
        <p className="text-body text-aegis-text-muted mb-4">{error}</p>
        <button onClick={refresh} className="btn-primary">
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry
        </button>
      </div>
    )
  }

  const handleKill = async (pid: number) => {
    if (!confirm(`Are you sure you want to kill process ${pid}?`)) return
    try {
      await killProcess(pid)
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to kill process')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-aegis-text-primary">Processes</h1>
          <p className="text-body text-aegis-text-muted">Running processes and resource usage</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={refresh} className="btn-ghost p-2" aria-label="Refresh data">
            <RefreshCw className="h-5 w-5" />
          </button>
        </div>
      </div>

      <Card variant="default" padding="none">
        <ProcessTable
          processes={filteredProcesses}
          readOnly={false}
          onKill={handleKill}
        />
      </Card>

      <Card variant="default" padding="md" className="glass-card-hover">
        <h3 className="text-heading-sm font-semibold text-aegis-text-primary mb-4">Process Statistics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 rounded-lg bg-aegis-bg-tertiary/50">
            <p className="metric-value text-display-sm font-bold text-aegis-text-primary">{processes.length}</p>
            <p className="metric-label mt-1">Total Processes</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-aegis-bg-tertiary/50">
            <p className="metric-value text-display-sm font-bold text-aegis-success">{processes.filter(p => p.status === 'running').length}</p>
            <p className="metric-label mt-1">Running</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-aegis-bg-tertiary/50">
            <p className="metric-value text-display-sm font-bold text-aegis-info">{processes.filter(p => p.status === 'sleeping').length}</p>
            <p className="metric-label mt-1">Sleeping</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-aegis-bg-tertiary/50">
            <p className="metric-value text-display-sm font-bold text-aegis-warning">{processes.reduce((sum, p) => sum + p.cpuPercent, 0).toFixed(1)}%</p>
            <p className="metric-label mt-1">Total CPU</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 rounded-lg bg-aegis-bg-tertiary/50">
            <p className="metric-value text-display-sm font-bold text-aegis-text-primary">{processes.reduce((sum, p) => sum + p.memoryPercent, 0).toFixed(1)}%</p>
            <p className="metric-label mt-1">Total Memory</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-aegis-bg-tertiary/50">
            <p className="metric-value text-display-sm font-bold text-aegis-text-primary">{processes.filter(p => p.cpuPercent > 10).length}</p>
            <p className="metric-label mt-1">High CPU {'>'}10%</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-aegis-bg-tertiary/50">
            <p className="metric-value text-display-sm font-bold text-aegis-text-primary">{processes.filter(p => p.memoryPercent > 10).length}</p>
            <p className="metric-label mt-1">High Mem {'>'}10%</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-aegis-bg-tertiary/50">
            <p className="metric-value text-display-sm font-bold text-aegis-text-primary">{processes.reduce((sum, p) => sum + (p.numThreads || 0), 0)}</p>
            <p className="metric-label mt-1">Total Threads</p>
          </div>
        </div>
      </Card>
    </div>
  )
}