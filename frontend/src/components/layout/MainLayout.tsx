import { Outlet, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { OfflineBanner } from '@/components/ui'
import { cn } from '@/utils/cn'

export function MainLayout() {
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'b' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setSidebarCollapsed(prev => !prev)
      }
      if (event.key === 'Escape') {
        setSidebarOpen(false)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-aegis-bg-primary">
      <OfflineBanner />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-aegis-bg-primary focus:text-aegis-accent focus:outline-none focus:ring-2 focus:ring-aegis-accent"
      >
        Skip to main content
      </a>

      <Sidebar />

      <div
        className={cn(
          'transition-all duration-300 ease-smooth',
          sidebarCollapsed ? 'md:ml-20' : 'md:ml-72'
        )}
      >
        <Header onMenuClick={() => setSidebarOpen(true)} />

        <main
          className={cn(
            'min-h-[calc(100vh-4rem)]',
            'p-4 md:p-6 lg:p-8',
            sidebarOpen && 'md:ml-72'
          )}
          id="main-content"
          tabIndex={-1}
          role="main"
        >
          <div className="grid-bg min-h-full" style={{ backgroundPosition: 'center center' }}>
            <Outlet />
          </div>
        </main>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-aegis-bg-primary/50 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  )
}