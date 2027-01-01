import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
} from 'recharts'
import { cn } from '@/utils/cn'
import type { DataPoint } from '@/types/system'

interface LineChartProps {
  data: DataPoint[]
  dataKey: string
  color?: 'accent' | 'success' | 'warning' | 'danger' | 'silver'
  height?: number
  showArea?: boolean
  showGrid?: boolean
  showXAxis?: boolean
  showYAxis?: boolean
  showTooltip?: boolean
  strokeWidth?: number
  dot?: boolean
  dotRadius?: number
  animate?: boolean
  className?: string
  yDomain?: [number | 'auto', number | 'auto']
  'aria-label'?: string
}

const COLORS = {
  accent: '#00d4ff',
  success: '#00ff88',
  warning: '#ffaa00',
  danger: '#ff3366',
  silver: '#888888',
}

const GRADIENT_IDS = {
  accent: 'gradient-accent',
  success: 'gradient-success',
  warning: 'gradient-warning',
  danger: 'gradient-danger',
  silver: 'gradient-silver',
}

export function LineChart({
  data,
  dataKey,
  color = 'accent',
  height = 200,
  showArea = true,
  showGrid = true,
  showXAxis = false,
  showYAxis = false,
  showTooltip = true,
  strokeWidth = 2,
  dotRadius = 0,
  animate = true,
  className,
  yDomain = [0, 'auto'],
  'aria-label': ariaLabel,
}: LineChartProps) {
  const strokeColor = COLORS[color]
  const gradientId = GRADIENT_IDS[color]

  if (!data.length) {
    return (
      <div className={cn('h-full w-full flex items-center justify-center', className)} style={{ height }} role="img" aria-label={ariaLabel || `${dataKey} chart`}>
        <div className="text-center text-aegis-text-muted">
          No data available
        </div>
      </div>
    )
  }

  return (
    <div className={cn('w-full', className)} style={{ height }} role="img" aria-label={ariaLabel || `${dataKey} chart`}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart
          data={data}
          margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
        >
          {showGrid && (
            <CartesianGrid
              strokeDasharray="4 4"
              stroke="#2a2a2a"
              vertical={false}
              horizontal={true}
            />
          )}

          {showArea && (
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity={0.15} />
                <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
              </linearGradient>
            </defs>
          )}

          <XAxis
            dataKey="time"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#666666', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
            interval="preserveStartEnd"
            dy={-4}
            hide={!showXAxis}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#666666', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
            domain={yDomain}
            hide={!showYAxis}
            width={30}
            orientation="left"
            tickFormatter={(value) => value >= 1000 ? `${(value/1000).toFixed(1)}k` : value.toString()}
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
              formatter={(value: number) => [value.toFixed(1), dataKey]}
              itemStyle={{ color: '#ffffff', fontWeight: 500 }}
            />
          )}

          {showArea && (
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              fill={`url(#${gradientId})`}
              isAnimationActive={animate}
              animationDuration={800}
              animationEasing="ease-out"
            />
          )}

          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            dot={dotRadius > 0 ? { r: dotRadius, strokeWidth: 2 } : false}
            activeDot={{ r: (dotRadius || 4) + 2, strokeWidth: 2, stroke: strokeColor }}
            isAnimationActive={animate}
            animationDuration={800}
            animationEasing="ease-out"
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  )
}

interface MultiLineChartProps {
  data: DataPoint[]
  lines: Array<{
    dataKey: string
    color: 'accent' | 'success' | 'warning' | 'danger' | 'silver'
    name: string
    strokeWidth?: number
  }>
  height?: number
  showGrid?: boolean
  showXAxis?: boolean
  showYAxis?: boolean
  showTooltip?: boolean
  className?: string
  yDomain?: [number | 'auto', number | 'auto']
}

export function MultiLineChart({
  data,
  lines,
  height = 200,
  showGrid = true,
  showXAxis = false,
  showYAxis = false,
  showTooltip = true,
  className,
  yDomain = [0, 'auto'],
}: MultiLineChartProps) {
  if (!data.length) {
    return (
      <div className={cn('h-full w-full flex items-center justify-center', className)} style={{ height }}>
        <div className="text-center text-aegis-text-muted">No data available</div>
      </div>
    )
  }

  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart
          data={data}
          margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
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
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#666666', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
            domain={yDomain}
            hide={!showYAxis}
            width={30}
            orientation="left"
            tickFormatter={(value) => value >= 1000 ? `${(value/1000).toFixed(1)}k` : value.toString()}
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
              formatter={(value: number, name: string) => [value.toFixed(1), name]}
              itemStyle={{ color: '#ffffff', fontWeight: 500 }}
            />
          )}

          {lines.map((line) => (
            <Line
              key={line.dataKey}
              type="monotone"
              dataKey={line.dataKey}
              stroke={COLORS[line.color]}
              strokeWidth={line.strokeWidth || 2}
              dot={false}
              isAnimationActive={true}
              animationDuration={800}
              animationEasing="ease-out"
              name={line.name}
            />
          ))}
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  )
}