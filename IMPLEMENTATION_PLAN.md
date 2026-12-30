# AEGIS Cybersecurity Dashboard - Implementation Plan

## Project Overview
A premium, futuristic cybersecurity dashboard with real Linux system monitoring, built with React + TypeScript + Vite + Tailwind CSS frontend and Python FastAPI backend.

---

## Architecture

```
aegis-dashboard/
├── frontend/                 # React + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Dashboard pages
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API services
│   │   ├── store/           # State management (Zustand)
│   │   ├── types/           # TypeScript types
│   │   ├── utils/           # Utilities
│   │   ├── styles/          # Global styles, Tailwind config
│   │   └── main.tsx         # Entry point
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.ts
├── backend/                  # Python FastAPI
│   ├── app/
│   │   ├── api/             # API routes
│   │   ├── core/            # Core config, security
│   │   ├── services/        # System monitoring services
│   │   ├── models/          # Pydantic models
│   │   └── main.py          # FastAPI app entry
│   ├── requirements.txt
│   └── pyproject.toml
├── docker-compose.yml        # Optional: for easy deployment
├── README.md
└── .gitignore
```

---

## Phase 1: Project Setup & Configuration

### 1.1 Frontend Setup
- Initialize Vite + React + TypeScript project
- Configure Tailwind CSS with custom design system
- Set up ESLint, Prettier, TypeScript strict mode
- Configure path aliases (@/* -> src/*)
- Install dependencies: lucide-react, recharts, zustand, axios, date-fns, clsx, tailwind-merge

### 1.2 Backend Setup
- Initialize FastAPI project with uv/pip
- Configure Pydantic Settings for environment management
- Set up logging, CORS, error handling
- Install dependencies: fastapi, uvicorn, psutil, pydantic, pydantic-settings, python-multipart

### 1.3 Design System (Tailwind Config)
```javascript
// Custom colors
colors: {
  'aegis': {
    'bg-primary': '#000000',      // Pure black
    'bg-secondary': '#0a0a0a',    // Near black
    'bg-tertiary': '#121212',     // Charcoal
    'bg-card': '#161616',         // Card background
    'bg-elevated': '#1a1a1a',     // Elevated surfaces
    'border': '#2a2a2a',          // Thin borders
    'border-hover': '#3a3a3a',    // Hover borders
    'accent': '#00d4ff',          // Cyan accent
    'accent-dim': '#00a8cc',      // Dimmed accent
    'silver': '#c0c0c0',          // Metallic silver
    'silver-dim': '#888888',      // Dimmed silver
    'text-primary': '#ffffff',    // Pure white
    'text-secondary': '#b0b0b0',  // Silver text
    'text-muted': '#666666',      // Muted text
    'success': '#00ff88',         // Success green
    'warning': '#ffaa00',         // Warning amber
    'danger': '#ff3366',          // Danger red
    'info': '#00d4ff',            // Info cyan
  }
}
```

---

## Phase 2: Backend API Development

### 2.1 System Monitoring Service (`services/system_monitor.py`)
Using `psutil` for real Linux metrics:

**Endpoints:**
- `GET /api/v1/system/overview` - CPU, RAM, Disk, Uptime, Load average
- `GET /api/v1/system/cpu` - Per-core usage, frequency, temperature
- `GET /api/v1/system/memory` - RAM/Swap usage, buffers, cache
- `GET /api/v1/system/disk` - Disk usage per mount, I/O stats
- `GET /api/v1/system/network` - Interface stats, connections, bandwidth
- `GET /api/v1/system/battery` - Battery health, percentage, status
- `GET /api/v1/system/processes` - Running processes with CPU/memory
- `GET /api/v1/system/uptime` - System boot time, uptime

### 2.2 Security Service (`services/security_monitor.py`)
Read-only security checks:

**Endpoints:**
- `GET /api/v1/security/firewall` - UFW/iptables status, rules
- `GET /api/v1/security/ssh` - SSH config audit, failed logins
- `GET /api/v1/security/ports` - Open ports, listening services
- `GET /api/v1/security/updates` - Available security updates
- `GET /api/v1/security/audit` - Lynis-style audit summary
- `GET /api/v1/security/alerts` - Recent security events from journalctl

### 2.3 Reports Service (`services/reports.py`)
- `GET /api/v1/reports/generate` - Generate PDF/JSON report
- `GET /api/v1/reports/history` - List previous reports
- `GET /api/v1/reports/download/:id` - Download report

### 2.4 WebSocket for Real-time Updates
- `WS /api/v1/ws/metrics` - Push real-time metrics every 2s
- `WS /api/v1/ws/alerts` - Push security alerts

---

## Phase 3: Frontend Core Components

### 3.1 Layout Components
- `Sidebar` - Collapsible navigation with AEGIS logo
- `Header` - Top bar with system status, user menu
- `MainLayout` - Wrapper with sidebar + main content
- `PageContainer` - Consistent page padding, transitions

### 3.2 UI Components (Glassmorphism Design)
- `Card` - Glassmorphism card with hover effects
- `MetricCard` - Large metric display with trend
- `CircularProgress` - Animated circular progress (security score)
- `LineChart` - Recharts wrapper with dark theme
- `AreaChart` - For CPU/RAM history
- `BarChart` - For network throughput
- `DataTable` - Sortable, filterable process table
- `StatusBadge` - Colored status indicators
- `AlertItem` - Security alert display
- `LoadingSkeleton` - Skeleton loaders
- `Button` - Variants: primary, secondary, ghost, danger
- `Tooltip` - Custom tooltip
- `Dropdown` - Keyboard accessible

### 3.3 Custom Hooks
- `useWebSocket` - Real-time data connection
- `useSystemMetrics` - Polling + WebSocket fallback
- `useProcesses` - Process list with sorting/filtering
- `useSecurityAlerts` - Alert management
- `useTheme` - Theme management (dark only)

---

## Phase 4: Dashboard Pages

### 4.1 Overview Page (Default)
- **Security Health Score** - Large animated circular progress (0-100)
- **System Vitals Grid** - 4 cards: CPU, RAM, Disk, Network
- **Real-time Charts** - CPU history (area), RAM history (area), Network I/O (bar)
- **Quick Actions** - Refresh, Export Report, Open Terminal
- **Recent Alerts** - Last 5 security alerts

### 4.2 System Monitor Page
- Detailed CPU breakdown (per-core, frequency, temp)
- Memory details (RAM, Swap, Buffers, Cache)
- Disk details (per mount, I/O stats, health)
- Battery details (health, cycles, capacity, status)
- Historical charts with time range selector (1h, 6h, 24h, 7d)

### 4.3 Network Page
- Interface list with stats (IP, MAC, Speed, RX/TX)
- Real-time bandwidth graph
- Active connections table (proto, local, remote, state, pid)
- Port scan results (open ports, services)
- Network quality metrics (latency, packet loss)

### 4.4 Security Page
- Firewall status (UFW/iptables) with rules list
- SSH security audit (config, keys, failed attempts)
- Open ports with service identification
- Available security updates
- System audit score (Lynis-inspired)
- Security alerts feed with severity filtering

### 4.5 Processes Page
- Searchable, sortable process table
- Columns: PID, Name, User, CPU%, MEM%, Status, Command
- Filter by: user, CPU threshold, memory threshold
- Process details modal (threads, open files, connections, env)
- Kill process (with confirmation - read-only by default)

### 4.6 Reports Page
- Report generator with options (time range, sections, format)
- Report history list with download/delete
- Scheduled reports (cron-like)
- Export formats: PDF, JSON, CSV

### 4.7 Settings Page
- General: Refresh interval, theme (dark only), language
- Monitoring: Enable/disable metrics, alert thresholds
- Notifications: Desktop notifications, sound, email webhook
- Security: API key management, allowed origins
- About: Version, system info, licenses

---

## Phase 5: Advanced Features

### 5.1 Real-time Updates
- WebSocket connection with auto-reconnect
- Fallback to polling (5s interval) if WS fails
- Optimistic UI updates
- Connection status indicator

### 5.2 Performance Optimizations
- Virtualized process list (react-window)
- Chart data decimation for large datasets
- Memoized components (React.memo, useMemo, useCallback)
- Code splitting by route (React.lazy + Suspense)
- Service worker for offline caching

### 5.3 Animations & Micro-interactions
- Framer Motion for page transitions
- Staggered entrance animations
- Hover/tap feedback on all interactive elements
- Loading states with skeletons
- Progress ring animations

### 5.4 Error Handling
- Global error boundary
- API error toasts with retry
- Offline detection
- Graceful degradation

---

## Phase 6: Polish & Documentation

### 6.1 Visual Polish
- Custom scrollbars
- Reduced motion support
- High contrast mode
- Focus visible styles
- Print stylesheets for reports

### 6.2 Testing
- Unit tests for utilities (Vitest)
- Component tests (React Testing Library)
- E2E tests (Playwright) - critical paths
- API contract tests

### 6.3 Documentation
- Comprehensive README with screenshots
- Installation guide (Docker + manual)
- Configuration reference
- API documentation (OpenAPI/Swagger)
- Contributing guide
- Changelog

### 6.4 Deployment
- Dockerfile (multi-stage)
- docker-compose.yml
- GitHub Actions CI/CD
- systemd service files for backend

---

## Technology Decisions

| Category | Choice | Rationale |
|----------|--------|-----------|
| Frontend Framework | React 18 + TypeScript | Mature, excellent TS support |
| Build Tool | Vite | Fast HMR, optimized builds |
| Styling | Tailwind CSS | Utility-first, design system friendly |
| State Management | Zustand | Lightweight, no boilerplate |
| Charts | Recharts | React-native, composable, accessible |
| Icons | Lucide React | Consistent, tree-shakeable |
| HTTP Client | Axios | Interceptors, cancellation |
| Date Handling | date-fns | Modular, tree-shakeable |
| Backend | FastAPI | Async, auto-docs, type-safe |
| System Metrics | psutil | Cross-platform, comprehensive |
| Process Manager | uv | Fast Python package manager |
| WebSockets | FastAPI WebSocket | Native support |

---

## Performance Budget (Target: i5-6300U, 8GB RAM)

| Metric | Target |
|--------|--------|
| Initial JS bundle | < 200 KB gzipped |
| First Contentful Paint | < 1.5s |
| Time to Interactive | < 2.5s |
| Memory usage (frontend) | < 150 MB |
| Memory usage (backend) | < 100 MB |
| CPU idle (dashboard open) | < 5% |
| WebSocket message latency | < 50ms |
| Chart render (60fps) | 60fps |

---

## Security Considerations

1. **Backend runs as non-root user**
2. **Read-only system access** - No write/execute endpoints
3. **Rate limiting** on all API endpoints
4. **CORS** restricted to frontend origin
5. **Input validation** on all endpoints (Pydantic)
6. **No sensitive data in logs**
7. **WebSocket authentication** via token
8. **HTTPS in production** (reverse proxy)

---

## Development Workflow

1. `npm run dev` - Frontend dev server (port 5173)
2. `uv run uvicorn app.main:app --reload` - Backend dev server (port 8000)
3. `npm run build` - Production build
4. `npm run preview` - Preview production build
5. `npm run test` - Run tests
6. `npm run lint` - Lint code
7. `npm run format` - Format code

---

## File Structure Details

### Frontend Key Files
```
frontend/src/
├── components/
│   ├── ui/                    # Base UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── CircularProgress.tsx
│   │   ├── DataTable.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── Tooltip.tsx
│   │   └── index.ts
│   ├── charts/                # Chart components
│   │   ├── CpuChart.tsx
│   │   ├── MemoryChart.tsx
│   │   ├── NetworkChart.tsx
│   │   └── SecurityScore.tsx
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   └── MainLayout.tsx
│   └── dashboard/
│       ├── MetricCard.tsx
│       ├── AlertFeed.tsx
│       ├── ProcessTable.tsx
│       └── SystemVitals.tsx
├── pages/
│   ├── Overview.tsx
│   ├── SystemMonitor.tsx
│   ├── Network.tsx
│   ├── Security.tsx
│   ├── Processes.tsx
│   ├── Reports.tsx
│   └── Settings.tsx
├── hooks/
│   ├── useWebSocket.ts
│   ├── useSystemMetrics.ts
│   ├── useProcesses.ts
│   └── useSecurityAlerts.ts
├── services/
│   ├── api.ts                 # Axios instance
│   ├── system.ts
│   ├── security.ts
│   └── reports.ts
├── store/
│   ├── useSystemStore.ts
│   ├── useUIStore.ts
│   └── useSettingsStore.ts
├── types/
│   ├── system.ts
│   ├── security.ts
│   └── api.ts
├── utils/
│   ├── formatters.ts
│   ├── helpers.ts
│   └── cn.ts                  # clsx + tailwind-merge
├── styles/
│   ├── globals.css
│   └── animations.css
└── main.tsx
```

### Backend Key Files
```
backend/app/
├── api/
│   ├── v1/
│   │   ├── system.py
│   │   ├── security.py
│   │   ├── reports.py
│   │   └── websocket.py
│   └── deps.py
├── core/
│   ├── config.py
│   ├── security.py
│   └── exceptions.py
├── services/
│   ├── system_monitor.py
│   ├── security_monitor.py
│   └── reports.py
├── models/
│   ├── system.py
│   ├── security.py
│   └── reports.py
└── main.py
```

---

## Next Steps

1. **Review and approve this plan**
2. **Create project structure** (frontend + backend)
3. **Implement Phase 1** - Project setup, design system
4. **Implement Phase 2** - Backend API with psutil
5. **Implement Phase 3** - Frontend core components
6. **Implement Phase 4** - Dashboard pages
6. **Implement Phase 5** - Real-time, performance, animations
7. **Implement Phase 6** - Polish, tests, documentation
8. **Final review and approval before any GitHub push**

---

## Questions for Approval

1. **Authentication**: Should the dashboard have login/auth, or run as a local tool?
2. **Process Control**: Should "kill process" be enabled (with confirmation), or strictly read-only?
3. **Report Format**: PDF generation requires additional dependencies (weasyprint/reportlab) - prefer JSON + HTML-to-PDF client-side?
4. **Docker**: Include Docker setup from the start?
5. **Systemd**: Generate systemd service files for production deployment?
6. **Port**: Frontend 5173, Backend 8000 - any conflicts?