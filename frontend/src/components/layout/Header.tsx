import { useState, useRef, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Bell,
  User,
  LogOut,
  Menu,
  Wifi,
  Database,
  Zap,
  Settings,
} from 'lucide-react'
import { cn } from '@/utils/cn'
import { Button } from '@/components/ui/Button'

const pages = [
  { name: 'Overview', href: '/', icon: 'LayoutDashboard' },
  { name: 'System Monitor', href: '/system', icon: 'Cpu' },
  { name: 'Network', href: '/network', icon: 'Globe' },
  { name: 'Security', href: '/security', icon: 'Shield' },
  { name: 'Processes', href: '/processes', icon: 'Activity' },
  { name: 'Analytics', href: '/analytics', icon: 'BarChart2' },
  { name: 'Reports', href: '/reports', icon: 'FileText' },
  { name: 'Settings', href: '/settings', icon: 'Settings' },
]

const statusItems = [
  { label: 'API', status: 'connected', icon: Database },
  { label: 'WebSocket', status: 'connected', icon: Wifi },
  { label: 'Monitoring', status: 'active', icon: Zap },
]

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState<'notifications' | 'user' | null>(null)
  const dropdownRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as HTMLElement)) {
        setDropdownOpen(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="sticky top-0 z-30 glass-panel border-b border-aegis-border" role="banner">
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="md:hidden btn-ghost p-2 -ml-2"
            aria-label="Open main navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          <nav className="hidden md:flex md:items-center md:gap-6" aria-label="Primary navigation">
            {pages.map((page) => (
              <Link
                key={page.name}
                to={page.href}
                className={cn(
                  'px-3 py-2 text-body-sm rounded-lg transition-colors duration-150',
                  location.pathname === page.href || (page.href !== '/' && location.pathname.startsWith(page.href))
                    ? 'text-aegis-accent bg-aegis-accent/10'
                    : 'text-aegis-text-muted hover:text-aegis-text-primary hover:bg-aegis-bg-tertiary'
                )}
                aria-current={location.pathname === page.href || (page.href !== '/' && location.pathname.startsWith(page.href)) ? 'page' : undefined}
              >
                {page.name}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-4" role="status" aria-live="polite" aria-label="System status">
            {statusItems.map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                <item.icon className={cn('h-3.5 w-3.5', item.status === 'connected' || item.status === 'active' ? 'text-aegis-success' : 'text-aegis-danger')} aria-hidden="true" />
                <span className="text-caption text-aegis-text-muted">{item.label}</span>
                <span className="sr-only">{item.status === 'connected' || item.status === 'active' ? 'Connected' : 'Disconnected'}</span>
              </div>
            ))}
          </div>

          <div className="relative" ref={dropdownRef}>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDropdownOpen(dropdownOpen === 'notifications' ? null : 'notifications')}
              aria-label="Notifications, 3 unread"
              aria-expanded={dropdownOpen === 'notifications'}
              aria-haspopup="true"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-aegis-danger text-[10px] font-medium flex items-center justify-center" aria-label="3 unread notifications">
                3
              </span>
            </Button>

            {dropdownOpen === 'notifications' && (
              <div className="dropdown-menu absolute right-0 mt-2 w-80" role="menu" aria-label="Notifications">
                <div className="px-3 py-2 border-b border-aegis-border">
                  <h4 className="text-body-sm font-medium text-aegis-text-primary">Notifications</h4>
                </div>
                <div className="max-h-64 overflow-y-auto" role="list">
                  {[
                    { title: 'High CPU Usage', desc: 'CPU exceeded 85% threshold', time: '2 min ago', severity: 'warning' },
                    { title: 'Firewall Rule Added', desc: 'New inbound rule for port 22', time: '15 min ago', severity: 'info' },
                    { title: 'Security Update Available', desc: 'Kernel security patch released', time: '1 hour ago', severity: 'success' },
                  ].map((alert, i) => (
                    <button
                      key={i}
                      className="dropdown-item w-full text-left p-3 gap-3"
                      role="menuitem"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-body-sm font-medium text-aegis-text-primary truncate">{alert.title}</p>
                        <p className="text-caption text-aegis-text-muted truncate">{alert.desc}</p>
                      </div>
                      <span className={cn('badge', alert.severity === 'warning' && 'badge-warning', alert.severity === 'info' && 'badge-info', alert.severity === 'success' && 'badge-success')}>
                        {alert.time}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="px-3 py-2 border-t border-aegis-border">
                  <Link to="/security" className="dropdown-item justify-center text-aegis-accent hover:bg-aegis-accent/10">
                    View all alerts
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="relative" ref={dropdownRef}>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDropdownOpen(dropdownOpen === 'user' ? null : 'user')}
              aria-label="User menu"
              aria-expanded={dropdownOpen === 'user'}
              aria-haspopup="true"
            >
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-aegis-accent to-aegis-accent-dim flex items-center justify-center" aria-hidden="true">
                <User className="h-5 w-5 text-aegis-bg-primary" />
              </div>
            </Button>

            {dropdownOpen === 'user' && (
              <div className="dropdown-menu absolute right-0 mt-2 w-48" role="menu" aria-label="User menu">
                <div className="px-3 py-2 border-b border-aegis-border">
                  <p className="text-body-sm font-medium text-aegis-text-primary">Administrator</p>
                  <p className="text-caption text-aegis-text-muted">admin@aegis.local</p>
                </div>
                <Link to="/settings" className="dropdown-item" role="menuitem">
                  <Settings className="h-4 w-4" aria-hidden="true" />
                  Settings
                </Link>
                <button className="dropdown-item text-aegis-danger" role="menuitem">
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-aegis-border bg-aegis-bg-secondary animate-slide-down" role="navigation" aria-label="Mobile navigation">
          <nav className="px-4 py-3 space-y-1">
            {pages.map((page) => (
              <Link
                key={page.name}
                to={page.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'block px-3 py-2.5 rounded-lg text-body-sm transition-colors duration-150',
                  location.pathname === page.href || (page.href !== '/' && location.pathname.startsWith(page.href))
                    ? 'text-aegis-accent bg-aegis-accent/10'
                    : 'text-aegis-text-muted hover:text-aegis-text-primary hover:bg-aegis-bg-tertiary'
                )}
                aria-current={location.pathname === page.href || (page.href !== '/' && location.pathname.startsWith(page.href)) ? 'page' : undefined}
              >
                {page.name}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}