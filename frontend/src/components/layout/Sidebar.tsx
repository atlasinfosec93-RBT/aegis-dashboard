import { NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'
import {
  LayoutDashboard,
  Cpu,
  Globe,
  Shield,
  Activity,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  BarChart2,
} from 'lucide-react'
import { cn } from '@/utils/cn'

const navigation = [
  { name: 'Overview', href: '/', icon: LayoutDashboard },
  { name: 'System Monitor', href: '/system', icon: Cpu },
  { name: 'Network', href: '/network', icon: Globe },
  { name: 'Security', href: '/security', icon: Shield },
  { name: 'Processes', href: '/processes', icon: Activity },
  { name: 'Analytics', href: '/analytics', icon: BarChart2 },
  { name: 'Reports', href: '/reports', icon: FileText },
  { name: 'Settings', href: '/settings', icon: Settings },
]

export function Sidebar() {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-full bg-aegis-bg-secondary border-r border-aegis-border',
        'transition-all duration-300 ease-smooth',
        collapsed ? 'w-20' : 'w-72'
      )}
      id="sidebar"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="flex h-full flex-col">
        <div className={cn('flex items-center gap-3 px-4 py-5 border-b border-aegis-border transition-all duration-300', collapsed && 'justify-center px-3')}>
          <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-aegis-accent to-aegis-accent-dim" aria-hidden="true">
            <ShieldCheck className="h-6 w-6 text-aegis-bg-primary" aria-hidden="true" />
            <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-aegis-success border-2 border-aegis-bg-secondary" aria-hidden="true" />
          </div>
          {!collapsed && (
            <span className="text-heading-md font-semibold text-aegis-text-primary whitespace-nowrap">
              AEGIS
            </span>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Navigation">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href || (item.href !== '/' && location.pathname.startsWith(item.href))
            const Icon = item.icon

            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive: active }) => cn(
                  'sidebar-link',
                  'group flex items-center gap-3 px-3 py-2.5 rounded-lg text-body-sm',
                  'transition-all duration-200 ease-smooth',
                  collapsed ? 'justify-center' : '',
                  active
                    ? 'sidebar-link-active bg-aegis-bg-tertiary text-aegis-text-primary border-l-2 border-aegis-accent'
                    : 'text-aegis-text-secondary hover:bg-aegis-bg-tertiary hover:text-aegis-text-primary'
                )}
                title={collapsed ? item.name : undefined}
                aria-current={isActive ? 'page' : undefined}
                aria-label={collapsed ? item.name : undefined}
              >
                {({ isActive: active }) => (
                  <>
                    <Icon className={cn('h-5 w-5 flex-shrink-0 transition-transform duration-200', active && 'text-aegis-accent')} aria-hidden="true" />
                    {!collapsed && <span className="truncate">{item.name}</span>}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className={cn('p-3 border-t border-aegis-border transition-all duration-300', collapsed && 'flex justify-center px-0')}>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              'btn-ghost rounded-lg p-2 transition-transform duration-300',
              collapsed && 'rotate-180'
            )}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            aria-controls="sidebar"
          >
            {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </button>
          {!collapsed && (
            <p className="mt-2 text-center text-caption text-aegis-text-muted">
              Press <kbd className="px-1.5 py-0.5 bg-aegis-bg-tertiary rounded text-aegis-text-secondary font-mono">B</kbd> to toggle
            </p>
          )}
        </div>
      </div>
    </aside>
  )
}