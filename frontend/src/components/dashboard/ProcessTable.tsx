import { useState, useMemo } from 'react'
import { cn } from '@/utils/cn'
import { Card } from '@/components/ui'
import { Search, ChevronUp, ChevronDown, Filter, X, Cpu, MemoryStick, Activity } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface Process {
  pid: number
  name: string
  user: string
  cpu: number
  memory: number
  memoryBytes: number
  status: 'running' | 'sleeping' | 'stopped' | 'zombie' | 'idle'
  command: string
  startTime: string
  threads?: number
  ppid?: number
}

interface ProcessTableProps {
  processes: Process[]
  onSort?: (key: keyof Process, direction: 'asc' | 'desc') => void
  onKill?: (pid: number) => void
  readOnly?: boolean
  className?: string
}

const STATUS_CONFIG = {
  running: { label: 'Running', color: 'text-aegis-success', bg: 'bg-aegis-success/10' },
  sleeping: { label: 'Sleeping', color: 'text-aegis-info', bg: 'bg-aegis-info/10' },
  stopped: { label: 'Stopped', color: 'text-aegis-warning', bg: 'bg-aegis-warning/10' },
  zombie: { label: 'Zombie', color: 'text-aegis-danger', bg: 'bg-aegis-danger/10' },
  idle: { label: 'Idle', color: 'text-aegis-text-muted', bg: 'bg-aegis-bg-tertiary' },
}

const SORTABLE_KEYS: (keyof Process)[] = ['pid', 'name', 'user', 'cpu', 'memory', 'status', 'startTime']

export function ProcessTable({ processes, onSort, onKill, readOnly = true, className }: ProcessTableProps) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<keyof Process>('cpu')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
  const [cpuFilter, setCpuFilter] = useState<number | ''>('')
  const [memFilter, setMemFilter] = useState<number | ''>('')
  const [showFilters, setShowFilters] = useState(false)

  const filteredProcesses = useMemo(() => {
    let result = [...processes]

    if (search) {
      const lowerSearch = search.toLowerCase()
      result = result.filter(p =>
        p.name.toLowerCase().includes(lowerSearch) ||
        p.command.toLowerCase().includes(lowerSearch) ||
        p.user.toLowerCase().includes(lowerSearch) ||
        String(p.pid).includes(lowerSearch)
      )
    }

    if (cpuFilter !== '') {
      result = result.filter(p => p.cpu >= cpuFilter)
    }

    if (memFilter !== '') {
      result = result.filter(p => p.memory >= memFilter)
    }

    result.sort((a, b) => {
      const aVal = a[sortKey]
      const bVal = b[sortKey]
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1
      return 0
    })

    return result
  }, [processes, search, sortKey, sortDirection, cpuFilter, memFilter])

  const handleSort = (key: keyof Process) => {
    if (!SORTABLE_KEYS.includes(key)) return
    if (sortKey === key) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDirection('desc')
    }
    onSort?.(key, sortKey === key ? (sortDirection === 'asc' ? 'desc' : 'asc') : 'desc')
  }

  const formatBytes = (bytes: number) => {
    if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(1)} GB`
    if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(1)} MB`
    if (bytes >= 1e3) return `${(bytes / 1e3).toFixed(1)} KB`
    return `${bytes} B`
  }

  return (
    <Card variant="default" padding="none" className={cn('overflow-hidden', className)}>
      <div className="px-6 py-4 border-b border-aegis-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <h3 className="text-heading-sm font-semibold text-aegis-text-primary">Processes</h3>
          <span className={cn('badge badge-neutral')}>{filteredProcesses.length} / {processes.length}</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-aegis-text-muted" />
            <input
              type="text"
              placeholder="Search processes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10 w-64 sm:w-80"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn('btn-secondary gap-2', showFilters && 'bg-aegis-accent/10 border-aegis-accent/30 text-aegis-accent')}
          >
            <Filter className="h-4 w-4" />
            <span className="hidden sm:inline">Filters</span>
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="px-6 py-4 border-b border-aegis-border/50 bg-aegis-bg-tertiary/30 animate-slide-down">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-aegis-text-muted" />
              <label className="text-caption text-aegis-text-muted">CPU ></label>
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                value={cpuFilter}
                onChange={(e) => setCpuFilter(e.target.value === '' ? '' : Number(e.target.value))}
                className="input w-24"
                placeholder="%"
              />
            </div>
            <div className="flex items-center gap-2">
              <MemoryStick className="h-4 w-4 text-aegis-text-muted" />
              <label className="text-caption text-aegis-text-muted">MEM ></label>
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                value={memFilter}
                onChange={(e) => setMemFilter(e.target.value === '' ? '' : Number(e.target.value))}
                className="input w-24"
                placeholder="%"
              />
            </div>
            {(cpuFilter !== '' || memFilter !== '') && (
              <button
                onClick={() => { setCpuFilter(''); setMemFilter('') }}
                className="btn-ghost text-caption text-aegis-text-muted hover:text-aegis-danger"
              >
                <X className="h-3.5 w-3.5 mr-1" />
                Clear
              </button>
            )}
          </div>
        </div>
      )}

      <div className="table-container overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              {[
                { key: 'pid', label: 'PID', width: 'w-16' },
                { key: 'name', label: 'Name', width: 'w-40' },
                { key: 'user', label: 'User', width: 'w-24' },
                { key: 'cpu', label: 'CPU %', width: 'w-20' },
                { key: 'memory', label: 'MEM %', width: 'w-20' },
                { key: 'status', label: 'Status', width: 'w-28' },
                { key: 'startTime', label: 'Started', width: 'w-32' },
                { key: 'command', label: 'Command', width: 'min-w-[300px]' },
              ].map((col) => (
                <th
                  key={col.key}
                  className={cn('whitespace-nowrap', col.width)}
                  onClick={() => handleSort(col.key as keyof Process)}
                  style={{ cursor: SORTABLE_KEYS.includes(col.key as keyof Process) ? 'pointer' : 'default' }}
                >
                  <div className="flex items-center gap-1">
                    <span>{col.label}</span>
                    {sortKey === col.key && (
                      sortDirection === 'asc' ? <ChevronUp className="h-3.5 w-3.5 text-aegis-accent" /> : <ChevronDown className="h-3.5 w-3.5 text-aegis-accent" />
                    )}
                  </div>
                </th>
              ))}
              {!readOnly && <th className="w-12 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filteredProcesses.length === 0 ? (
              <tr>
                <td colSpan={readOnly ? 8 : 9} className="px-4 py-12 text-center text-aegis-text-muted">
                  No processes found
                </td>
              </tr>
            ) : (
              filteredProcesses.map((process) => {
                const statusConfig = STATUS_CONFIG[process.status]
                return (
                  <tr key={process.pid} className="hover:bg-aegis-bg-elevated/50">
                    <td className="font-mono text-aegis-text-secondary">{process.pid}</td>
                    <td className="font-medium text-aegis-text-primary truncate max-w-[200px]">{process.name}</td>
                    <td className="text-aegis-text-secondary font-mono text-body-sm">{process.user}</td>
                    <td className={cn('font-mono font-medium', process.cpu > 50 ? 'text-aegis-danger' : process.cpu > 20 ? 'text-aegis-warning' : 'text-aegis-text-primary')}>
                      {process.cpu.toFixed(1)}%
                    </td>
                    <td className={cn('font-mono font-medium', process.memory > 50 ? 'text-aegis-danger' : process.memory > 20 ? 'text-aegis-warning' : 'text-aegis-text-primary')}>
                      {process.memory.toFixed(1)}%
                    </td>
                    <td>
                      <span className={cn('badge', statusConfig.bg.replace('bg-', 'badge-').replace('/10', ''), statusConfig.color)}>
                        {statusConfig.label}
                      </span>
                    </td>
                    <td className="text-body-sm text-aegis-text-muted font-mono">
                      {formatDistanceToNow(new Date(process.startTime), { addSuffix: true })}
                    </td>
                    <td className="text-body-sm text-aegis-text-muted font-mono truncate max-w-[300px]">{process.command}</td>
                    {!readOnly && (
                      <td className="text-right">
                        <button
                          onClick={() => onKill?.(process.pid)}
                          className="btn-danger p-1.5 text-caption"
                          disabled={process.pid === 1}
                        >
                          <Activity className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </Card>
  )
}