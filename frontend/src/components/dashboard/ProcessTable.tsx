import { useState, useMemo, useRef, useCallback } from 'react'
import { cn } from '@/utils/cn'
import { Card } from '@/components/ui'
import { Search, ChevronUp, ChevronDown, Filter, X, Cpu, MemoryStick, Activity } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { useVirtualizer } from '@tanstack/react-virtual'
import type { ProcessInfo } from '@/types/system'

interface ProcessTableProps {
  processes: ProcessInfo[]
  onSort?: (_key: keyof ProcessInfo, _direction: 'asc' | 'desc') => void
  onKill?: (_pid: number) => void
  readOnly?: boolean
  className?: string
}

const SORTABLE_KEYS: (keyof ProcessInfo)[] = ['pid', 'name', 'username', 'cpuPercent', 'memoryPercent', 'status', 'createTime']

const STATUS_CONFIG = {
  running: { label: 'Running', color: 'text-aegis-success', bg: 'bg-aegis-success/10' },
  sleeping: { label: 'Sleeping', color: 'text-aegis-info', bg: 'bg-aegis-info/10' },
  stopped: { label: 'Stopped', color: 'text-aegis-warning', bg: 'bg-aegis-warning/10' },
  zombie: { label: 'Zombie', color: 'text-aegis-danger', bg: 'bg-aegis-danger/10' },
  idle: { label: 'Idle', color: 'text-aegis-text-muted', bg: 'bg-aegis-bg-tertiary' },
} as const

const ROW_HEIGHT = 48

export function ProcessTable({ processes, onSort, onKill, readOnly = true, className }: ProcessTableProps) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<keyof ProcessInfo>('cpuPercent')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
  const [cpuFilter, setCpuFilter] = useState<number | ''>('')
  const [memFilter, setMemFilter] = useState<number | ''>('')
  const [showFilters, setShowFilters] = useState(false)
  const parentRef = useRef<HTMLDivElement>(null)

  const filteredProcesses = useMemo(() => {
    let result = [...processes]

    if (search) {
      const lowerSearch = search.toLowerCase()
      result = result.filter(p =>
        p.name.toLowerCase().includes(lowerSearch) ||
        p.cmdline.toLowerCase().includes(lowerSearch) ||
        p.username.toLowerCase().includes(lowerSearch) ||
        String(p.pid).includes(lowerSearch)
      )
    }

    if (cpuFilter !== '') {
      result = result.filter(p => p.cpuPercent >= cpuFilter)
    }

    if (memFilter !== '') {
      result = result.filter(p => p.memoryPercent >= memFilter)
    }

    result.sort((a, b) => {
      const aVal = a[sortKey] as number | string
      const bVal = b[sortKey] as number | string
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1
      return 0
    })

    return result
  }, [processes, search, sortKey, sortDirection, cpuFilter, memFilter])

  const handleSort = useCallback((key: keyof ProcessInfo) => {
    if (!SORTABLE_KEYS.includes(key)) return
    if (sortKey === key) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDirection('desc')
    }
    onSort?.(key, sortKey === key ? (sortDirection === 'asc' ? 'desc' : 'asc') : 'desc')
  }, [sortKey, sortDirection, onSort])

  const virtualizer = useVirtualizer({
    count: filteredProcesses.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 5,
  })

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
              aria-label="Search processes by name, command, user, or PID"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn('btn-secondary gap-2', showFilters && 'bg-aegis-accent/10 border-aegis-accent/30 text-aegis-accent')}
            aria-expanded={showFilters}
            aria-controls="process-filters"
          >
            <Filter className="h-4 w-4" />
            <span className="hidden sm:inline">Filters</span>
          </button>
        </div>
      </div>

      {showFilters && (
        <div
          id="process-filters"
          className="px-6 py-4 border-b border-aegis-border/50 bg-aegis-bg-tertiary/30 animate-slide-down"
          role="region"
          aria-label="Process filters"
        >
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-aegis-text-muted" aria-hidden="true" />
              <label htmlFor="cpu-filter" className="text-caption text-aegis-text-muted">CPU {'>'}</label>
              <input
                id="cpu-filter"
                type="number"
                min="0"
                max="100"
                step="1"
                value={cpuFilter}
                onChange={(e) => setCpuFilter(e.target.value === '' ? '' : Number(e.target.value))}
                className="input w-24"
                placeholder="%"
                aria-label="Minimum CPU percentage"
              />
            </div>
            <div className="flex items-center gap-2">
              <MemoryStick className="h-4 w-4 text-aegis-text-muted" aria-hidden="true" />
              <label htmlFor="mem-filter" className="text-caption text-aegis-text-muted">MEM {'>'}</label>
              <input
                id="mem-filter"
                type="number"
                min="0"
                max="100"
                step="1"
                value={memFilter}
                onChange={(e) => setMemFilter(e.target.value === '' ? '' : Number(e.target.value))}
                className="input w-24"
                placeholder="%"
                aria-label="Minimum memory percentage"
              />
            </div>
            {(cpuFilter !== '' || memFilter !== '') && (
              <button
                onClick={() => { setCpuFilter(''); setMemFilter('') }}
                className="btn-ghost text-caption text-aegis-text-muted hover:text-aegis-danger"
                aria-label="Clear all filters"
              >
                <X className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>
        </div>
      )}

      <div
        ref={parentRef}
        className="table-container overflow-y-auto"
        style={{ height: 'calc(100vh - 300px)', minHeight: '400px', maxHeight: '600px' }}
        role="region"
        aria-label="Process list"
        tabIndex={0}
      >
        <table className="table" role="grid">
          <thead>
            <tr role="row">
              {[
                { key: 'pid', label: 'PID', width: 'w-16' },
                { key: 'name', label: 'Name', width: 'w-40' },
                { key: 'username', label: 'User', width: 'w-24' },
                { key: 'cpuPercent', label: 'CPU %', width: 'w-20' },
                { key: 'memoryPercent', label: 'MEM %', width: 'w-20' },
                { key: 'status', label: 'Status', width: 'w-28' },
                { key: 'createTime', label: 'Started', width: 'w-32' },
                { key: 'cmdline', label: 'Command', width: 'min-w-[300px]' },
              ].map((col) => (
                <th
                  key={col.key}
                  className={cn('whitespace-nowrap', col.width)}
                  onClick={() => handleSort(col.key as keyof ProcessInfo)}
                  style={{ cursor: SORTABLE_KEYS.includes(col.key as keyof ProcessInfo) ? 'pointer' : 'default' }}
                  role="columnheader"
                  aria-sort={sortKey === col.key ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'}
                  tabIndex={SORTABLE_KEYS.includes(col.key as keyof ProcessInfo) ? 0 : undefined}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && SORTABLE_KEYS.includes(col.key as keyof ProcessInfo)) {
                      e.preventDefault()
                      handleSort(col.key as keyof ProcessInfo)
                    }
                  }}
                >
                  <div className="flex items-center gap-1">
                    <span>{col.label}</span>
                    {sortKey === col.key && (
                      sortDirection === 'asc' ? <ChevronUp className="h-3.5 w-3.5 text-aegis-accent" aria-hidden="true" /> : <ChevronDown className="h-3.5 w-3.5 text-aegis-accent" aria-hidden="true" />
                    )}
                  </div>
                </th>
              ))}
              {!readOnly && <th className="w-12 text-right" role="columnheader" aria-label="Actions">Actions</th>}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {filteredProcesses.length === 0 ? (
              <tr>
                <td colSpan={readOnly ? 8 : 9} className="px-4 py-12 text-center text-aegis-text-muted" role="cell">
                  No processes found
                </td>
              </tr>
            ) : (
              <>
                {virtualizer.getVirtualItems().map((virtualRow) => {
                  const process = filteredProcesses[virtualRow.index]
                  const statusConfig = STATUS_CONFIG[process.status as keyof typeof STATUS_CONFIG]
                  return (
                    <tr
                      key={process.pid}
                      className="hover:bg-aegis-bg-elevated/50"
                      role="row"
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: `${ROW_HEIGHT}px`,
                        transform: `translateY(${virtualRow.start}px)`,
                      }}
                    >
                      <td className="font-mono text-aegis-text-secondary" role="cell">{process.pid}</td>
                      <td className="font-medium text-aegis-text-primary truncate max-w-[200px]" role="cell">{process.name}</td>
                      <td className="text-aegis-text-secondary font-mono text-body-sm" role="cell">{process.username}</td>
                      <td className={cn('font-mono font-medium', process.cpuPercent > 50 ? 'text-aegis-danger' : process.cpuPercent > 20 ? 'text-aegis-warning' : 'text-aegis-text-primary')} role="cell">
                        {process.cpuPercent.toFixed(1)}%
                      </td>
                      <td className={cn('font-mono font-medium', process.memoryPercent > 50 ? 'text-aegis-danger' : process.memoryPercent > 20 ? 'text-aegis-warning' : 'text-aegis-text-primary')} role="cell">
                        {process.memoryPercent.toFixed(1)}%
                      </td>
                      <td role="cell">
                        <span className={cn('badge', statusConfig.bg.replace('bg-', 'badge-').replace('/10', ''), statusConfig.color)}>
                          {statusConfig.label}
                        </span>
                      </td>
                      <td className="text-body-sm text-aegis-text-muted font-mono" role="cell">
                        {formatDistanceToNow(new Date(process.createTime), { addSuffix: true })}
                      </td>
                      <td className="text-body-sm text-aegis-text-muted font-mono truncate max-w-[300px]" role="cell">{process.cmdline}</td>
                      {!readOnly && (
                        <td className="text-right" role="cell">
                          <button
                            onClick={() => onKill?.(process.pid)}
                            className="btn-danger p-1.5 text-caption"
                            disabled={process.pid === 1}
                            aria-label={`Kill process ${process.name} (PID: ${process.pid})`}
                          >
                            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      )}
                    </tr>
                  )
                })}
              </>
            )}
            <div
              style={{
                height: `${virtualizer.getTotalSize()}px`,
                width: '100%',
                position: 'relative',
              }}
              aria-hidden="true"
            />
          </tbody>
        </table>
      </div>
    </Card>
  )
}