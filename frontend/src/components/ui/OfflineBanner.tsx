import { cn } from '@/utils/cn'
import { WifiOff, X } from 'lucide-react'
import { useOfflineBanner } from '@/hooks/useOnlineStatus'

export function OfflineBanner() {
  const { isVisible, dismiss } = useOfflineBanner()

  if (!isVisible) return null

  return (
    <div
      className={cn(
        'fixed top-0 left-0 right-0 z-50',
        'bg-aegis-warning/90 backdrop-blur-glass border-b border-aegis-warning/30',
        'animate-slide-down',
        'flex items-center justify-center gap-3 px-4 py-3',
        'text-aegis-bg-primary font-medium text-body-sm'
      )}
      role="status"
      aria-live="assertive"
      aria-atomic="true"
    >
      <WifiOff className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
      <span>You appear to be offline. Some features may be unavailable.</span>
      <button
        onClick={dismiss}
        className="flex-shrink-0 p-1 rounded hover:bg-aegis-bg-primary/20 transition-colors"
        aria-label="Dismiss offline notification"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}