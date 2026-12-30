import { useState, useRef, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Bell,
  User,
  LogOut,
  Menu,
  X,
  Wifi,
  WifiOff,
  Database,
  DatabaseOff,
  Zap,
  ZapOff,
} from 'lucide-react'
import { cn } from '@/utils/cn'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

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
  { label: 'API', status: 'connected', icon: Database, iconOff: DatabaseOff },
  { label: 'WebSocket', status: 'connected', icon: Wifi, iconOff: WifiOff },
  { label: 'Monitoring', status: 'active', icon: Zap, iconOff: ZapOff },
]

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState<'notifications' | 'user' | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const currentPage = pages.find(p => location.pathname === p.href || (p.href !== '/' && location.pathname.startsWith(p.href)))

  return (
    <header className="sticky top-0 z-30 glass-panel border-b border-aegis-border">
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="md:hidden btn-ghost p-2 -ml-2"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden md:flex md:items-center md:gap-6">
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
              >
                {page.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-4">
            {statusItems.map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                <item.icon className={cn('h-3.5 w-3.5', item.status === 'connected' || item.status === 'active' ? 'text-aegis-success' : 'text-aegis-danger')} />
                <span className="text-caption text-aegis-text-muted">{item.label}</span>
              </div>
            ))}
          </div>

          <div className="relative" ref={dropdownRef}>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDropdownOpen(dropdownOpen === 'notifications' ? null : 'notifications')}
              aria-label="Notifications"
              aria-expanded={dropdownOpen === 'notifications'}
            >
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-aegis-danger text-[10px] font-medium flex items-center justify-center">
                3
              </span>
            </Button>

            {dropdownOpen === 'notifications' && (
              <div className="dropdown-menu absolute right-0 mt-2 w-80">
                <div className="px-3 py-2 border-b border-aegis-border">
                  <h4 className="text-body-sm font-medium text-aegis-text-primary">Notifications</h4>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {[
                    { title: 'High CPU Usage', desc: 'CPU exceeded 85% threshold', time: '2 min ago', severity: 'warning' },
                    { title: 'Firewall Rule Added', desc: 'New inbound rule for port 22', time: '15 min ago', severity: 'info' },
                    { title: 'Security Update Available', desc: 'Kernel security patch released', time: '1 hour ago', severity: 'success' },
                  ].map((alert, i) => (
                    <button key={i} className="dropdown-item w-full text-left p-3 gap-3">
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
            >
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-aegis-accent to-aegis-accent-dim flex items-center justify-center">
                <User className="h-5 w-5 text-aegis-bg-primary" />
              </div>
            </Button>

            {dropdownOpen === 'user' && (
              <div className="dropdown-menu absolute right-0 mt-2 w-48">
                <div className="px-3 py-2 border-b border-aegis-border">
                  <p className="text-body-sm font-medium text-aegis-text-primary">Administrator</p>
                  <p className="text-caption text-aegis-text-muted">admin@aegis.local</p>
                </div>
                <Link to="/settings" className="dropdown-item">
                  <Settings className="h-4 w-4" />
                  Settings
                </Link>
                <button className="dropdown-item text-aegis-danger">
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-aegis-border bg-aegis-bg-secondary animate-slide-down">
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