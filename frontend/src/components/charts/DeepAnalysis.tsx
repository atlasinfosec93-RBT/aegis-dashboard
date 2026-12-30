import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  TrendingUp, TrendingDown, Minus, AlertTriangle, CheckCircle,
  Info, BarChart2, LineChart, PieChart, Zap, Eye, Search,
  Filter, Download, RefreshCw, ChevronDown, ChevronUp
} from 'lucide-react'
import { cn } from '@/utils/cn'
import { Card } from '@/components/ui'
import { PremiumLineChart, PremiumAreaChart, PremiumBarChart, PremiumDonutChart } from './PremiumCharts'

interface TimeSeriesPoint {
  time: string
  value: number
  [key: string]: string | number
}

interface StatisticalSummary {
  mean: number
  median: number
  min: number
  max: number
  stdDev: number
  variance: number
  percentiles: { p25: number; p50: number; p75: number; p90: number; p95: number; p99: number }
  trend: 'up' | 'down' | 'stable'
  trendStrength: number
  anomalies: number
  changeRate: number
}

function calculateStatistics(data: TimeSeriesPoint[], valueKey: string): StatisticalSummary {
  const values = data.map(d => d[valueKey] as number).filter(v => !isNaN(v))
  if (!values.length) {
    return { mean: 0, median: 0, min: 0, max: 0, stdDev: 0, variance: 0, percentiles: { p25: 0, p50: 0, p75: 0, p90: 0, p95: 0, p99: 0 }, trend: 'stable', trendStrength: 0, anomalies: 0, changeRate: 0 }
  }

  const sorted = [...values].sort((a, b) => a - b)
  const sum = values.reduce((a, b) => a + b, 0)
  const mean = sum / values.length
  const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length
  const stdDev = Math.sqrt(variance)

  const percentile = (p: number) => sorted[Math.min(Math.floor(sorted.length * p), sorted.length - 1)]

  const firstHalf = values.slice(0, Math.floor(values.length / 2))
  const lastHalf = values.slice(Math.ceil(values.length / 2))
  const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length
  const lastAvg = lastHalf.reduce((a, b) => a + b, 0) / lastHalf.length
  const trendDiff = lastAvg - firstAvg
  const trend = trendDiff > mean * 0.05 ? 'up' : trendDiff < -mean * 0.05 ? 'down' : 'stable'
  const trendStrength = Math.min(Math.abs(trendDiff) / mean, 1)

  const threshold = mean + 2 * stdDev
  const anomalies = values.filter(v => v > threshold || v < mean - 2 * stdDev).length

  const changeRate = values.length > 1 ? ((values[values.length - 1] - values[0]) / values[0]) * 100 : 0

  return {
    mean,
    median: sorted[Math.floor(sorted.length / 2)],
    min: sorted[0],
    max: sorted[sorted.length - 1],
    stdDev,
    variance,
    percentiles: {
      p25: percentile(0.25),
      p50: percentile(0.5),
      p75: percentile(0.75),
      p90: percentile(0.9),
      p95: percentile(0.95),
      p99: percentile(0.99),
    },
    trend,
    trendStrength,
    anomalies,
    changeRate,
  }
}

function formatValue(value: number, unit = ''): string {
  if (value >= 1e9) return `${(value/1e9).toFixed(2)}B ${unit}`
  if (value >= 1e6) return `${(value/1e6).toFixed(2)}M ${unit}`
  if (value >= 1e3) return `${(value/1e3).toFixed(2)}K ${unit}`
  return `${value.toFixed(2)} ${unit}`
}

interface StatisticalPanelProps {
  title: string
  data: TimeSeriesPoint[]
  valueKey: string
  unit?: string
  color?: 'primary' | 'success' | 'warning' | 'danger'
  className?: string
}

export function StatisticalPanel({ title, data, valueKey, unit = '', color = 'primary', className }: StatisticalPanelProps) {
  const stats = useMemo(() => calculateStatistics(data, valueKey), [data, valueKey])
  const [expanded, setExpanded] = useState(false)

  const trendIcon = stats.trend === 'up' ? TrendingUp : stats.trend === 'down' ? TrendingDown : Minus
  const trendColor = stats.trend === 'up' ? 'text-aegis-success' : stats.trend === 'down' ? 'text-aegis-danger' : 'text-aegis-text-muted'

  return (
    <Card variant="default" padding="md" className={cn('glass-card-hover', className)}>
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-heading-sm font-semibold text-aegis-text-primary">{title}</h3>
        <button
          onClick={() => setExpanded(!expanded)}
          className={cn('btn-ghost p-1.5 transition-transform', expanded && 'rotate-180')}
          aria-label={expanded ? 'Collapse' : 'Expand'}
        >
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-caption text-aegis-text-muted">Current</p>
          <p className="text-heading-md font-bold text-aegis-text-primary tabular-nums">
            {formatValue(data[data.length - 1]?.[valueKey] as number || 0, unit)}
          </p>
        </div>
        <div>
          <p className="text-caption text-aegis-text-muted">Average</p>
          <p className="text-heading-md font-bold text-aegis-text-secondary tabular-nums">
            {formatValue(stats.mean, unit)}
          </p>
        </div>
        <div>
          <p className="text-caption text-aegis-text-muted">Min / Max</p>
          <p className="text-body-sm font-mono text-aegis-text-secondary">
            {formatValue(stats.min, unit)} / {formatValue(stats.max, unit)}
          </p>
        </div>
        <div>
          <p className="text-caption text-aegis-text-muted">Std Dev</p>
          <p className="text-body-sm font-mono text-aegis-text-secondary tabular-nums">
            {formatValue(stats.stdDev, unit)}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between p-3 rounded-lg bg-aegis-bg-tertiary/50 mb-4">
        <div className="flex items-center gap-2">
          <span className={cn('text-body-sm font-medium', trendColor)}>
            {stats.trend === 'up' && <TrendingUp className="h-4 w-4 inline" />}
            {stats.trend === 'down' && <TrendingDown className="h-4 w-4 inline" />}
            {stats.trend === 'stable' && <Minus className="h-4 w-4 inline" />}
            <span className="capitalize">{stats.trend}</span>
          </span>
          <span className="text-caption text-aegis-text-muted">({(stats.trendStrength * 100).toFixed(0)}%)</span>
        </div>
        <div className="flex items-center gap-4 text-caption">
          <span className="flex items-center gap-1 text-aegis-warning">
            <AlertTriangle className="h-3.5 w-3.5" />
            {stats.anomalies} anomalies
          </span>
          <span className={cn('font-mono', stats.changeRate >= 0 ? 'text-aegis-success' : 'text-aegis-danger')}>
            {stats.changeRate >= 0 ? '+' : ''}{stats.changeRate.toFixed(1)}%
          </span>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="border-t border-aegis-border/50 pt-4 space-y-3">
              <h4 className="text-body-sm font-medium text-aegis-text-secondary">Percentiles</h4>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'P25', value: stats.percentiles.p25 },
                  { label: 'P50', value: stats.percentiles.p50 },
                  { label: 'P75', value: stats.percentiles.p75 },
                  { label: 'P90', value: stats.percentiles.p90 },
                  { label: 'P95', value: stats.percentiles.p95 },
                  { label: 'P99', value: stats.percentiles.p99 },
                ].map((p) => (
                  <div key={p.label} className="flex justify-between text-body-sm p-2 rounded bg-aegis-bg-tertiary/50">
                    <span className="text-aegis-text-muted">{p.label}</span>
                    <span className="font-mono text-aegis-text-primary">{formatValue(p.value, unit)}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  )
}

interface TrendAnalysisProps {
  data: TimeSeriesPoint[]
  valueKey: string
  title: string
  unit?: string
  thresholds?: Array<{ value: number; label: string; color: string }>
  className?: string
}

export function TrendAnalysis({ data, valueKey, title, unit = '', thresholds = [], className }: TrendAnalysisProps) {
  const stats = useMemo(() => calculateStatistics(data, valueKey), [data, valueKey])
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h' | '7d'>('1h')

  const filteredData = useMemo(() => {
    const points = { '1h': 60, '6h': 72, '24h': 144, '7d': 168 }[timeRange]
    return data.slice(-points)
  }, [data, timeRange])

  const chartData = filteredData.map(d => ({ time: d.time, [valueKey]: d[valueKey] }))

  return (
    <Card variant="default" padding="md" className={cn('glass-card-hover', className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-heading-sm font-semibold text-aegis-text-primary flex items-center gap-2">
          <LineChart className="h-5 w-5 text-aegis-accent" />
          {title}
        </h3>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1 bg-aegis-bg-tertiary rounded-lg p-1 border border-aegis-border">
            {['1h', '6h', '24h', '7d'].map(range => (
              <button
                key={range}
                onClick={() => setTimeRange(range as any)}
                className={cn(
                  'px-3 py-1.5 text-caption font-medium rounded-md transition-colors duration-150',
                  timeRange === range
                    ? 'bg-aegis-accent text-aegis-bg-primary'
                    : 'text-aegis-text-muted hover:text-aegis-text-primary'
                )}
              >
                {range === '1h' ? '1H' : range === '6h' ? '6H' : range === '24h' ? '24H' : '7D'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4 mb-4">
        <StatisticalPanel
          title="Current"
          data={filteredData}
          valueKey={valueKey}
          unit={unit}
          color="primary"
        />
        <StatisticalPanel
          title="Average"
          data={filteredData}
          valueKey={valueKey}
          unit={unit}
          color="success"
        />
        <StatisticalPanel
          title="Peak"
          data={filteredData}
          valueKey={valueKey}
          unit={unit}
          color="warning"
        />
        <StatisticalPanel
          title="Trend"
          data={filteredData}
          valueKey={valueKey}
          unit={unit}
          color="danger"
        />
      </div>

      <PremiumAreaChart
        data={chartData}
        dataKey={valueKey}
        name={title}
        color="primary"
        height={250}
        showGrid
        showXAxis
        showYAxis
        threshold={thresholds.map(t => ({ value: t.value, color: t.color, label: t.label }))}
      />

      {thresholds.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {thresholds.map((t, i) => (
            <span
              key={i}
              className={cn(
                'badge px-3 py-1.5',
                `bg-${t.color}/20 text-${t.color} border border-${t.color}/30`
              )}
            >
              {t.label}: {formatValue(t.value, unit)}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-aegis-border/50">
        <h4 className="text-body-sm font-medium text-aegis-text-secondary mb-3">Key Insights</h4>
        <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-4">
          <InsightCard
            icon={TrendingUp}
            color="success"
            label="Trend"
            value={stats.trend === 'up' ? 'Increasing' : stats.trend === 'down' ? 'Decreasing' : 'Stable'}
            description={`Strength: ${(stats.trendStrength * 100).toFixed(0)}%`}
          />
          <InsightCard
            icon={AlertTriangle}
            color="warning"
            label="Anomalies"
            value={stats.anomalies.toString()}
            description="Points outside 2σ"
          />
          <InsightCard
            icon={BarChart2}
            color="primary"
            label="Volatility"
            value={stats.stdDev > stats.mean * 0.3 ? 'High' : stats.stdDev > stats.mean * 0.1 ? 'Medium' : 'Low'}
            description={`CV: ${((stats.stdDev / stats.mean) * 100).toFixed(1)}%`}
          />
          <InsightCard
            icon={Zap}
            color="danger"
            label="Change Rate"
            value={`${stats.changeRate >= 0 ? '+' : ''}${stats.changeRate.toFixed(1)}%`}
            description="Period over period"
          />
        </div>
      </div>
    </Card>
  )
}

function InsightCard({ icon: Icon, color, label, value, description }: {
  icon: React.ComponentType<{ className?: string }>
  color: 'primary' | 'success' | 'warning' | 'danger'
  label: string
  value: string
  description: string
}) {
  return (
    <div className="p-3 rounded-lg bg-aegis-bg-tertiary/50 border border-aegis-border/50">
      <div className="flex items-center gap-2 mb-1">
        <Icon className={cn('h-4 w-4', `text-aegis-${color}`)} />
        <span className="text-caption text-aegis-text-muted">{label}</span>
      </div>
      <p className="text-heading-sm font-bold text-aegis-text-primary">{value}</p>
      <p className="text-caption text-aegis-text-muted">{description}</p>
    </div>
  )
}

interface CorrelationMatrixProps {
  data: Record<string, TimeSeriesPoint[]>
  keys: string[]
  labels: Record<string, string>
  className?: string
}

export function CorrelationMatrix({ data, keys, labels, className }: CorrelationMatrixProps) {
  const matrix = useMemo(() => {
    return keys.map(key1 => 
      keys.map(key2 => {
        const series1 = data[key1]?.map(d => d[key1] as number).filter(v => !isNaN(v)) || []
        const series2 = data[key2]?.map(d => d[key2] as number).filter(v => !isNaN(v)) || []
        const len = Math.min(series1.length, series2.length)
        if (len < 2) return 0
        
        const s1 = series1.slice(-len)
        const s2 = series2.slice(-len)
        const mean1 = s1.reduce((a, b) => a + b, 0) / len
        const mean2 = s2.reduce((a, b) => a + b, 0) / len
        
        let num = 0, den1 = 0, den2 = 0
        for (let i = 0; i < len; i++) {
          const diff1 = s1[i] - mean1
          const diff2 = s2[i] - mean2
          num += diff1 * diff2
          den1 += diff1 * diff1
          den2 += diff2 * diff2
        }
        return den1 && den2 ? num / Math.sqrt(den1 * den2) : 0
      })
    )
  }, [data, keys])

  return (
    <Card variant="default" padding="md" className={cn('glass-card-hover', className)}>
      <h3 className="text-heading-sm font-semibold text-aegis-text-primary mb-4 flex items-center gap-2">
        <PieChart className="h-5 w-5 text-aegis-accent" />
        Correlation Matrix
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-center">
          <thead>
            <tr>
              <th className="p-2 text-caption text-aegis-text-muted">Metric</th>
              {keys.map(k => (
                <th key={k} className="p-2 text-caption text-aegis-text-muted font-mono w-20">
                  {labels[k] || k}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {keys.map((key1, i) => (
              <tr key={key1}>
                <td className="p-2 text-body-sm font-medium text-aegis-text-primary font-mono">
                  {labels[key1] || key1}
                </td>
                {keys.map((key2, j) => {
                  const corr = matrix[i][j]
                  const absCorr = Math.abs(corr)
                  return (
                    <td key={key2} className="p-2">
                      <div
                        className={cn(
                          'w-full h-8 rounded flex items-center justify-center font-mono text-body-sm transition-colors',
                          corr > 0.7 ? 'bg-aegis-success/20 text-aegis-success' :
                          corr > 0.3 ? 'bg-aegis-primary/20 text-aegis-primary' :
                          corr > -0.3 ? 'bg-aegis-bg-tertiary text-aegis-text-muted' :
                          corr > -0.7 ? 'bg-aegis-warning/20 text-aegis-warning' :
                          'bg-aegis-danger/20 text-aegis-danger'
                        )}
                      >
                        {i === j ? '—' : corr.toFixed(2)}
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center gap-4 text-caption text-aegis-text-muted">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-aegis-success/20" /> Strong +</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-aegis-primary/20" /> Moderate +</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-aegis-bg-tertiary" /> Weak</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-aegis-warning/20" /> Moderate -</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-aegis-danger/20" /> Strong -</span>
      </div>
    </Card>
  )
}

interface AnomalyDetectorProps {
  data: TimeSeriesPoint[]
  valueKey: string
  threshold?: number
  windowSize?: number
  className?: string
}

export function AnomalyDetector({ data, valueKey, threshold = 2, windowSize = 20, className }: AnomalyDetectorProps) {
  const anomalies = useMemo(() => {
    const values = data.map((d, i) => ({ index: i, time: d.time, value: d[valueKey] as number }))
    const results: Array<{ index: number; time: string; value: number; expected: number; deviation: number; severity: 'low' | 'medium' | 'high' }> = []

    for (let i = windowSize; i < values.length; i++) {
      const window = values.slice(i - windowSize, i)
      const mean = window.reduce((s, v) => s + v.value, 0) / window.length
      const std = Math.sqrt(window.reduce((s, v) => s + Math.pow(v.value - mean, 2), 0) / window.length)
      
      const deviation = (values[i].value - mean) / (std || 1)
      
      if (Math.abs(deviation) > threshold) {
        results.push({
          index: values[i].index,
          time: values[i].time,
          value: values[i].value,
          expected: mean,
          deviation,
          severity: Math.abs(deviation) > 3 ? 'high' : Math.abs(deviation) > 2.5 ? 'medium' : 'low'
        })
      }
    }
    return results
  }, [data, valueKey, threshold, windowSize])

  return (
    <Card variant="default" padding="md" className={cn('glass-card-hover', className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-heading-sm font-semibold text-aegis-text-primary flex items-center gap-2">
          <Search className="h-5 w-5 text-aegis-accent" />
          Anomaly Detection
        </h3>
        <span className={cn('badge', anomalies.length > 0 ? 'badge-warning' : 'badge-success')}>
          {anomalies.length} anomalies
        </span>
      </div>

      {anomalies.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <CheckCircle className="h-12 w-12 text-aegis-success/50 mb-3" />
          <p className="text-body text-aegis-text-secondary">No anomalies detected</p>
          <p className="text-body-sm text-aegis-text-muted mt-1">All values within {threshold}σ threshold</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {anomalies.slice(-20).reverse().map((anomaly, i) => (
            <motion.div
              key={anomaly.index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={cn(
                'flex items-center gap-3 p-3 rounded-lg border transition-colors',
                anomaly.severity === 'high' ? 'bg-aegis-danger/10 border-aegis-danger/30' :
                anomaly.severity === 'medium' ? 'bg-aegis-warning/10 border-aegis-warning/30' :
                'bg-aegis-info/10 border-aegis-info/30'
              )}
            >
              <div className={cn('w-2.5 h-2.5 rounded-full flex-shrink-0',
                anomaly.severity === 'high' ? 'bg-aegis-danger' :
                anomaly.severity === 'medium' ? 'bg-aegis-warning' : 'bg-aegis-info'
              )} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-body-sm font-medium text-aegis-text-primary">{anomaly.time}</span>
                  <span className={cn('badge badge-neutral text-xs',
                    anomaly.severity === 'high' && 'badge-danger',
                    anomaly.severity === 'medium' && 'badge-warning',
                    anomaly.severity === 'low' && 'badge-info'
                  )}>
                    {anomaly.severity}
                  </span>
                </div>
                <div className="flex items-center gap-4 mt-1 text-caption text-aegis-text-muted">
                  <span>Value: <span className="font-mono text-aegis-text-primary">{anomaly.value.toFixed(2)}</span></span>
                  <span>Expected: <span className="font-mono text-aegis-text-secondary">{anomaly.expected.toFixed(2)}</span></span>
                  <span>Deviation: <span className={cn('font-mono', anomaly.deviation > 0 ? 'text-aegis-danger' : 'text-aegis-success')}>{anomaly.deviation > 0 ? '+' : ''}{anomaly.deviation.toFixed(1)}σ</span></span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </Card>
  )
}

interface ForecastProps {
  data: TimeSeriesPoint[]
  valueKey: string
  forecastSteps?: number
  className?: string
}

export function Forecast({ data, valueKey, forecastSteps = 10, className }: ForecastProps) {
  const forecast = useMemo(() => {
    const values = data.map(d => d[valueKey] as number).filter(v => !isNaN(v))
    if (values.length < 5) return []

    // Simple linear regression forecast
    const n = values.length
    const x = Array.from({ length: n }, (_, i) => i)
    const y = values
    
    const sumX = x.reduce((a, b) => a + b, 0)
    const sumY = y.reduce((a, b) => a + b, 0)
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0)
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0)
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX)
    const intercept = (sumY - slope * sumX) / n
    
    const lastTime = data[data.length - 1].time
    const results = []
    for (let i = 1; i <= forecastSteps; i++) {
      const predicted = intercept + slope * (n + i - 1)
      results.push({
        time: `+${i}`,
        predicted: Math.max(0, predicted),
        confidence: Math.max(0.5, 1 - i * 0.05)
      })
    }
    return results
  }, [data, valueKey, forecastSteps])

  return (
    <Card variant="default" padding="md" className={cn('glass-card-hover', className)}>
      <h3 className="text-heading-sm font-semibold text-aegis-text-primary mb-4 flex items-center gap-2">
        <Zap className="h-5 w-5 text-aegis-accent" />
        Forecast (Linear Trend)
      </h3>
      <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-5">
        {forecast.map((f, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-3 rounded-lg bg-aegis-bg-tertiary/50 border border-aegis-border/50 text-center"
          >
            <p className="text-caption text-aegis-text-muted">{f.time}</p>
            <p className="text-heading-sm font-bold text-aegis-text-primary tabular-nums">{f.predicted.toFixed(1)}</p>
            <p className="text-caption text-aegis-text-muted">Confidence: {(f.confidence * 100).toFixed(0)}%</p>
          </motion.div>
        ))}
      </div>
    </Card>
  )
}