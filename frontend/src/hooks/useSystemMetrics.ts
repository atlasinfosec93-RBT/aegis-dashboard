import { useState, useEffect, useCallback, useRef } from 'react'
import { systemService, systemApi } from '@/services'
import type { SystemOverview, CpuHistoryPoint, MemoryHistoryPoint, NetworkHistoryPoint, ProcessInfo } from '@/types/system'

const REFRESH_INTERVAL = 5000
const HISTORY_REFRESH_INTERVAL = 30000

// Detect if running on static hosting (GitHub Pages, etc.) where WebSocket/backend is not available
const isStaticHosting = typeof window !== 'undefined' && 
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') === false &&
  !import.meta.env.VITE_API_URL

export function useSystemMetrics() {
  const [overview, setOverview] = useState<SystemOverview | null>(null)
  const [cpuHistory, setCpuHistory] = useState<CpuHistoryPoint[]>([])
  const [memoryHistory, setMemoryHistory] = useState<MemoryHistoryPoint[]>([])
  const [networkHistory, setNetworkHistory] = useState<NetworkHistoryPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [connected, setConnected] = useState(false)

  const wsCleanupRef = useRef<(() => void) | null>(null)
  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const historyIntervalRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const fetchOverview = useCallback(async () => {
    try {
      const data = await systemService.getOverview()
      setOverview(data)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch system overview')
    }
  }, [])

  const fetchHistory = useCallback(async () => {
    try {
      const [cpu, memory, network] = await Promise.all([
        systemService.getCpuHistory(),
        systemService.getMemoryHistory(),
        systemService.getNetworkHistory(),
      ])
      setCpuHistory(cpu)
      setMemoryHistory(memory)
      setNetworkHistory(network)
    } catch (e) {
      console.error('Failed to fetch history:', e)
    }
  }, [])

  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true)
      await Promise.all([
        fetchOverview(),
        fetchHistory(),
      ])
      setLoading(false)
    }

    loadInitialData()

    intervalRef.current = setInterval(fetchOverview, REFRESH_INTERVAL)
    historyIntervalRef.current = setInterval(fetchHistory, HISTORY_REFRESH_INTERVAL)

    // Only attempt WebSocket connection if not on static hosting and WS URL is configured
    if (!isStaticHosting && import.meta.env.VITE_WS_URL) {
      const wsUrl = import.meta.env.VITE_WS_URL.replace('http', 'ws')
      try {
        const ws = new WebSocket(`${wsUrl}/ws/metrics`)
        ws.onopen = () => setConnected(true)
        ws.onclose = () => setConnected(false)
        ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data)
            if (message.type === 'system:metrics' && message.payload) {
              setOverview(prev => prev ? { ...prev, ...message.payload } : message.payload)
            }
          } catch (e) {
            console.error('WS parse error:', e)
          }
        }
        ws.onerror = () => setConnected(false)

        return () => {
          ws.close()
        }
      } catch (e) {
        console.warn('WebSocket not available, using polling only')
        setConnected(false)
      }
    } else {
      setConnected(false)
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (historyIntervalRef.current) clearInterval(historyIntervalRef.current)
      if (wsCleanupRef.current) wsCleanupRef.current()
    }
  }, [fetchOverview, fetchHistory])

  const refresh = useCallback(async () => {
    await fetchOverview()
  }, [fetchOverview])

  return {
    overview,
    cpuHistory,
    memoryHistory,
    networkHistory,
    loading,
    error,
    connected,
    refresh,
  }
}

export function useProcesses() {
  const [processes, setProcesses] = useState<ProcessInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchProcesses = useCallback(async () => {
    try {
      const data = await systemService.getProcesses()
      setProcesses(data)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch processes')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProcesses()
    const interval = setInterval(fetchProcesses, REFRESH_INTERVAL)
    return () => clearInterval(interval)
  }, [fetchProcesses])

  const killProcess = useCallback(async (pid: number) => {
    try {
      await systemService.killProcess(pid)
      setProcesses(prev => prev.filter(p => p.pid !== pid))
    } catch (e) {
      throw e
    }
  }, [])

  return {
    processes,
    loading,
    error,
    refresh: fetchProcesses,
    killProcess,
  }
}