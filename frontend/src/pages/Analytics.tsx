import { useMemo } from 'react'
import { BarChart2, LineChart, PieChart, Zap, Search, Filter, RefreshCw, Download } from 'lucide-react'
import { Card } from '@/components/ui'
import { 
  PremiumLineChart, 
  PremiumAreaChart, 
  PremiumBarChart, 
  PremiumDonutChart,
  PremiumComposedChart 
} from '@/components/charts/PremiumCharts'
import { 
  TrendAnalysis, 
  CorrelationMatrix, 
  AnomalyDetector, 
  Forecast 
} from '@/components/charts/DeepAnalysis'
import { cn } from '@/utils/cn'

const generateMockData = (points: number, baseValue: number, variance: number, trend: number = 0) => {
  const data = []
  let value = baseValue
  const now = Date.now()
  
  for (let i = points - 1; i >= 0; i--) {
    const time = new Date(now - i * 60000)
    value += (Math.random() - 0.5) * variance + trend
    value = Math.max(0, value)
    data.push({
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: time.getTime(),
      value,
      cpu: Math.max(0, Math.min(100, 20 + Math.sin(i * 0.3) * 15 + (Math.random() - 0.5) * 10)),
      memory: Math.max(0, Math.min(100, 45 + Math.sin(i * 0.2) * 10 + (Math.random() - 0.5) * 8)),
      disk: Math.max(0, Math.min(100, 35 + Math.sin(i * 0.1) * 5 + (Math.random() - 0.5) * 3)),
      network: Math.max(0, Math.random() * 50 * 1024 * 1024),
      temperature: Math.max(30, Math.min(80, 45 + Math.sin(i * 0.15) * 10 + (Math.random() - 0.5) * 5)),
    })
  }
  return data
}

const mockData = generateMockData(120, 50, 15, 0.02)
const mockCorrelationData = {
  cpu: mockData.map(d => ({ time: d.time, cpu: d.cpu })),
  memory: mockData.map(d => ({ time: d.time, memory: d.memory })),
  disk: mockData.map(d => ({ time: d.time, disk: d.disk })),
  network: mockData.map(d => ({ time: d.time, network: d.network / 1024 / 1024 })),
  temperature: mockData.map(d => ({ time: d.time, temperature: d.temperature })),
}

export default function Analytics() {
  const chartData = useMemo(() => mockData.map(d => ({ 
    time: d.time, 
    value: d.value,
    cpu: d.cpu,
    memory: d.memory,
    disk: d.disk,
    network: d.network / 1024 / 1024,
    temperature: d.temperature,
  })), [])

  const donutData = useMemo(() => [
    { name: 'CPU', value: 35, color: 'primary' as const },
    { name: 'Memory', value: 28, color: 'success' as const },
    { name: 'Disk', value: 22, color: 'warning' as const },
    { name: 'Network', value: 15, color: 'danger' as const },
  ], [])

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-aegis-text-primary">Advanced Analytics</h1>
          <p className="text-body text-aegis-text-muted">Deep analysis, premium charts, and predictive insights</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary gap-2">
            <Download className="h-4 w-4" />
            Export Report
          </button>
          <button className="btn-ghost p-2">
            <RefreshCw className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PremiumLineChart
          data={chartData}
          lines={[
            { dataKey: 'cpu', name: 'CPU %', color: 'primary', strokeWidth: 2 },
            { dataKey: 'memory', name: 'Memory %', color: 'success', strokeWidth: 2 },
            { dataKey: 'disk', name: 'Disk %', color: 'warning', strokeWidth: 2 },
          ]}
          height={350}
          showGrid
          showXAxis
          showYAxis
          showLegend
          showBrush
          referenceLines={[
            { value: 80, label: 'Warning Threshold', color: '#ffaa00' },
            { value: 90, label: 'Critical Threshold', color: '#ff3366' },
          ]}
        />

        <PremiumAreaChart
          data={chartData}
          dataKey="network"
          name="Network Throughput"
          color="primary"
          height={350}
          showGrid
          showXAxis
          showYAxis
          threshold={[
            { value: 30, color: '#ffaa00', label: 'High Usage' },
            { value: 45, color: '#ff3366', label: 'Saturation' },
          ]}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <PremiumBarChart
          data={chartData.slice(-24)}
          bars={[
            { dataKey: 'cpu', name: 'CPU', color: 'primary', radius: [6, 6, 0, 0] },
            { dataKey: 'memory', name: 'Memory', color: 'success', radius: [6, 6, 0, 0] },
            { dataKey: 'disk', name: 'Disk', color: 'warning', radius: [6, 6, 0, 0] },
          ]}
          height={300}
          showGrid
          showXAxis
          showYAxis
          showLegend
          barSize={16}
        />

        <PremiumComposedChart
          data={chartData.slice(-24)}
          bars={[
            { dataKey: 'network', name: 'Network (MB/s)', color: 'primary' },
          ]}
          lines={[
            { dataKey: 'temperature', name: 'Temperature (°C)', color: 'danger', yAxisId: 'right' },
          ]}
          height={300}
          showGrid
        />

        <PremiumDonutChart
          data={donutData}
          height={300}
          total={100}
          unit="%"
        />
      </div>

      <TrendAnalysis
        data={chartData}
        valueKey="cpu"
        title="CPU Usage Trend Analysis"
        unit="%"
        thresholds={[
          { value: 70, label: 'Warning', color: '#ffaa00' },
          { value: 85, label: 'Critical', color: '#ff3366' },
        ]}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <TrendAnalysis
          data={chartData}
          valueKey="memory"
          title="Memory Usage Trend Analysis"
          unit="%"
          thresholds={[
            { value: 80, label: 'Warning', color: '#ffaa00' },
            { value: 90, label: 'Critical', color: '#ff3366' },
          ]}
        />

        <TrendAnalysis
          data={chartData}
          valueKey="temperature"
          title="Temperature Trend Analysis"
          unit="°C"
          thresholds={[
            { value: 65, label: 'Warning', color: '#ffaa00' },
            { value: 75, label: 'Critical', color: '#ff3366' },
          ]}
        />
      </div>

      <CorrelationMatrix
        data={mockCorrelationData}
        keys={['cpu', 'memory', 'disk', 'network', 'temperature']}
        labels={{
          cpu: 'CPU',
          memory: 'RAM',
          disk: 'Disk',
          network: 'Net',
          temperature: 'Temp',
        }}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <AnomalyDetector
          data={chartData}
          valueKey="cpu"
          threshold={2}
          windowSize={20}
        />

        <AnomalyDetector
          data={chartData}
          valueKey="memory"
          threshold={2}
          windowSize={20}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Forecast data={chartData} valueKey="cpu" forecastSteps={12} />
        <Forecast data={chartData} valueKey="memory" forecastSteps={12} />
        <Forecast data={chartData} valueKey="temperature" forecastSteps={12} />
      </div>
    </div>
  )
}