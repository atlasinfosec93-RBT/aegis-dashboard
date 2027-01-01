import { Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import { MainLayout } from './components/layout/MainLayout'
import { PageLoader } from './components/ui/LoadingSkeleton'
import { ErrorBoundary } from './components/ui'

const Overview = lazy(() => import('./pages/Overview'))
const SystemMonitor = lazy(() => import('./pages/SystemMonitor'))
const Network = lazy(() => import('./pages/Network'))
const Security = lazy(() => import('./pages/Security'))
const Processes = lazy(() => import('./pages/Processes'))
const Reports = lazy(() => import('./pages/Reports'))
const Settings = lazy(() => import('./pages/Settings'))
const Analytics = lazy(() => import('./pages/Analytics'))

function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<Overview />} />
            <Route path="system" element={<SystemMonitor />} />
            <Route path="network" element={<Network />} />
            <Route path="security" element={<Security />} />
            <Route path="processes" element={<Processes />} />
            <Route path="reports" element={<Reports />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}

export default App