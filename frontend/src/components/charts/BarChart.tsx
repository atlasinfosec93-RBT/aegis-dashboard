import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import { cn } from '@/utils/cn'
import type { DataPoint } from '@/types/system'

interface BarChartProps {
  data: DataPoint[]
  dataKeys: Array<{
    key: string
    color: 'accent' | 'success' | 'warning' | 'danger' | 'silver'
    name: string
  }>
  height?: number
  showGrid?: boolean
  showXAxis?: boolean
  showYAxis?: boolean
  showTooltip?: boolean
  barSize?: number
  radius?: [number, number, number, number]
  className?: string
  yDomain?: [number | 'auto', number | 'auto']
  ariaLabel?: string
}

const COLORS = {
  accent: '#00d4ff',
  success: '#00ff88',
  warning: '#ffaa00',
  danger: '#ff3366',
  silver: '#888888',
}

export function BarChart({
  data,
  dataKeys,
  height = 200,
  showGrid = true,
  showXAxis = true,
  showYAxis = false,
  showTooltip = true,
  barSize = 12,
  radius = [4, 4, 0, 0] as const,
  className,
  yDomain = [0, 'auto'] as const,
  ariaLabel,
}: BarChartProps) {
  if (!data.length) {
    return (
      <div className={cn('h-full w-full flex items-center justify-center', className)} style={{ height }}>
        <div className="text-center text-aegis-text-muted">No data available</div>
      </div>
    )
  }

  return (
    <div
      className={cn('w-full', className)}
      style={{ height }}
      role="img"
      aria-label={ariaLabel || 'Bar chart visualization'}
    >
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart
          data={data}
          margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
          barSize={barSize}
        >
          {showGrid && (
            <CartesianGrid
              strokeDasharray="4 4"
              stroke="#2a2a2a"
              vertical={false}
              horizontal={true}
            />
          )}

          <XAxis
            dataKey="time"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#666666', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
            interval="preserveStartEnd"
            dy={-4}
            hide={!showXAxis}
            tickMargin={4}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#666666', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
            domain={yDomain}
            hide={!showYAxis}
            width={30}
            orientation="left"
            tickFormatter={(value) => {
              if (value >= 1e9) return `${(value/1e9).toFixed(1)}G`
              if (value >= 1e6) return `${(value/1e6).toFixed(1)}M`
              if (value >= 1e3) return `${(value/1e3).toFixed(1)}K`
              return value.toString()
            }}
          />

          {showTooltip && (
            <Tooltip
              contentStyle={{
                backgroundColor: '#161616',
                border: '1px solid #2a2a2a',
                borderRadius: '8px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
                padding: '8px 12px',
              }}
              labelStyle={{ color: '#b0b0b0', fontSize: '11px', fontFamily: 'JetBrains Mono, monospace' }}
              formatter={(value: number, name: string) => {
                if (value >= 1e9) return [`${(value/1e9).toFixed(2)} GB`, name]
                if (value >= 1e6) return [`${(value/1e6).toFixed(2)} MB`, name]
                if (value >= 1e3) return [`${(value/1e3).toFixed(2)} KB`, name]
                return [`${value.toFixed(2)} B`, name]
              }}
              itemStyle={{ color: '#ffffff', fontWeight: 500 }}
            />
          )}

          {dataKeys.map((dataKey) => (
            <Bar
              key={dataKey.key}
              dataKey={dataKey.key}
              fill={COLORS[dataKey.color]}
              radius={radius}
              name={dataKey.name}
              maxBarSize={barSize}
            >
              {data.map((_, i) => (
                <Cell key={`cell-${dataKey.key}-${i}`} fill={COLORS[dataKey.color]} />
              ))}
            </Bar>
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  )
}

interface StackedBarChartProps {
  data: DataPoint[]
  dataKeys: Array<{
    key: string
    color: 'accent' | 'success' | 'warning' | 'danger' | 'silver'
    name: string
  }>
  height?: number
  showGrid?: boolean
  showXAxis?: boolean
  showYAxis?: boolean
  showTooltip?: boolean
  className?: string
  ariaLabel?: string
}

export function StackedBarChart({
  data,
  dataKeys,
  height = 100,
  showGrid = false,
  showXAxis = false,
  showYAxis = false,
  showTooltip = true,
  className,
  ariaLabel,
}: StackedBarChartProps) {
  if (!data.length) {
    return (
      <div className={cn('h-full w-full flex items-center justify-center', className)} style={{ height }}>
        <div className="text-center text-aegis-text-muted">No data available</div>
      </div>
    )
  }

  return (
    <div
      className={cn('w-full', className)}
      style={{ height }}
      role="img"
      aria-label={ariaLabel || 'Stacked bar chart visualization'}
    >
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart
          data={data}
          margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
          layout="vertical"
        >
          {showGrid && (
            <CartesianGrid
              strokeDasharray="4 4"
              stroke="#2a2a2a"
              vertical={true}
              horizontal={false}
            />
          )}

          <XAxis
            type="number"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#666666', fontSize: 10 }}
            hide={!showXAxis}
            tickFormatter={(value) => {
              if (value >= 1e9) return `${(value/1e9).toFixed(1)}G`
              if (value >= 1e6) return `${(value/1e6).toFixed(1)}M`
              if (value >= 1e3) return `${(value/1e3).toFixed(1)}K`
              return value.toString()
            }}
          />

          <YAxis
            dataKey="time"
            type="category"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#666666', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
            hide={!showYAxis}
            width={50}
          />

          {showTooltip && (
            <Tooltip
              contentStyle={{
                backgroundColor: '#161616',
                border: '1px solid #2a2a2a',
                borderRadius: '8px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
                padding: '8px 12px',
              }}
              labelStyle={{ color: '#b0b0b0', fontSize: '11px', fontFamily: 'JetBrains Mono, monospace' }}
              formatter={(value: number, name: string) => {
                if (value >= 1e9) return [`${(value/1e9).toFixed(2)} GB`, name]
                if (value >= 1e6) return [`${(value/1e6).toFixed(2)} MB`, name]
                if (value >= 1e3) return [`${(value/1e3).toFixed(2)} KB`, name]
                return [`${value.toFixed(2)} B`, name]
              }}
              itemStyle={{ color: '#ffffff', fontWeight: 500 }}
            />
          )}

          {dataKeys.map((dataKey) => (
            <Bar
              key={dataKey.key}
              dataKey={dataKey.key}
              stackId="a"
              fill={COLORS[dataKey.color]}
              radius={[0, 4, 4, 0]}
              name={dataKey.name}
            >
              {data.map((_, i) => (
                <Cell key={`cell-${dataKey.key}-${i}`} fill={COLORS[dataKey.color]} />
              ))}
            </Bar>
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  )
}