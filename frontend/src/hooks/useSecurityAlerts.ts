import { useState, useEffect, useCallback } from 'react'
import { securityApi } from '@/services'
import { api } from '@/services/api'
import type { SecurityOverview, SecurityAlert, AuditResult } from '@/types/security'

const REFRESH_INTERVAL = 10000

export function useSecurityOverview() {
  const [overview, setOverview] = useState<SecurityOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchOverview = useCallback(async () => {
    try {
      const data = await securityApi.getOverview()
      setOverview(data)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch security overview')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOverview()
    const interval = setInterval(fetchOverview, REFRESH_INTERVAL)
    return () => clearInterval(interval)
  }, [fetchOverview])

  return {
    overview,
    loading,
    error,
    refresh: fetchOverview,
  }
}

export function useSecurityAlerts() {
  const [alerts, setAlerts] = useState<SecurityAlert[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAlerts = useCallback(async () => {
    try {
      const data = await securityApi.getAlerts()
      setAlerts(data)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch alerts')
    } finally {
      setLoading(false)
    }
  }, [])

  const acknowledge = useCallback(async (id: string) => {
    await securityApi.acknowledgeAlert(id)
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a))
  }, [])

  const dismiss = useCallback(async (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id))
  }, [])

  useEffect(() => {
    fetchAlerts()
    const interval = setInterval(fetchAlerts, REFRESH_INTERVAL)

    // Also listen for real-time alerts via WebSocket
    const cleanup = api.onMessage<{ alert: SecurityAlert }>('security:alert', (payload: { alert: SecurityAlert }) => {
      setAlerts(prev => [payload.alert, ...prev])
    })

    return () => {
      clearInterval(interval)
      cleanup()
    }
  }, [fetchAlerts])

  return {
    alerts,
    loading,
    error,
    refresh: fetchAlerts,
    acknowledge,
    dismiss,
  }
}

export function useAudit() {
  const [audit, setAudit] = useState<AuditResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAudit = useCallback(async () => {
    try {
      const data = await securityApi.getAudit()
      setAudit(data)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch audit')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAudit()
    const interval = setInterval(fetchAudit, 60000)
    return () => clearInterval(interval)
  }, [fetchAudit])

  return {
    audit,
    loading,
    error,
    refresh: fetchAudit,
  }
}