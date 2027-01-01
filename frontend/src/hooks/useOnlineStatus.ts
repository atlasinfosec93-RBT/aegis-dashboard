import { useState, useEffect, useCallback } from 'react'

interface OnlineStatus {
  isOnline: boolean
  wasOffline: boolean
  checkConnection: () => Promise<void>
}

export function useOnlineStatus(): OnlineStatus {
  const [isOnline, setIsOnline] = useState(true)
  const [wasOffline, setWasOffline] = useState(false)

  const checkConnection = useCallback(async () => {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000)
      
      await fetch('/api/health', {
        method: 'HEAD',
        cache: 'no-cache',
        signal: controller.signal,
      })
      
      clearTimeout(timeoutId)
      setIsOnline(true)
    } catch {
      setIsOnline(false)
    }
  }, [])

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      setWasOffline(true)
      checkConnection()
    }

    const handleOffline = () => {
      setIsOnline(false)
      setWasOffline(true)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Initial check
    checkConnection()

    // Periodic check every 30 seconds
    const interval = setInterval(checkConnection, 30000)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      clearInterval(interval)
    }
  }, [checkConnection])

  return { isOnline, wasOffline, checkConnection }
}

export function useOfflineBanner(): { isVisible: boolean; dismiss: () => void } {
  const { isOnline, wasOffline } = useOnlineStatus()
  const [dismissed, setDismissed] = useState(false)

  const isVisible = !isOnline || (wasOffline && !dismissed)

  const dismiss = () => {
    setDismissed(true)
  }

  return { isVisible, dismiss }
}