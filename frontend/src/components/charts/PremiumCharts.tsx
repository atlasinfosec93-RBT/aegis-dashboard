import { useState, useRef } from 'react'
import {
  AreaChart as RechartsAreaChart,
  Area,
  LineChart as RechartsLineChart,
  Line,
  BarChart as RechartsBarChart,
  Bar,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
  ReferenceArea,
  Brush,
} from 'recharts'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/utils/cn'
import type { DataPoint } from '@/types/system'

const PREMIUM_COLORS = {
  primary: '#00d4ff',
  secondary: '#00a8cc',
  success: '#00ff88',
  warning: '#ffaa00',
  danger: '#ff3366',
  info: '#00d4ff',
  silver: '#c0c0c0',
  silverDim: '#888888',
}

const GRADIENTS = {
  primary: 'gradient-premium-primary',
  secondary: 'gradient-premium-secondary',
  success: 'gradient-premium-success',
  warning: 'gradient-premium-warning',
  danger: 'gradient-premium-danger',
  info: 'gradient-premium-info',
  silver: 'gradient-premium-silver',
  silverDim: 'gradient-premium-silver-dim',
}

interface PremiumLineChartProps {
  data: DataPoint[]
  lines: Array<{
    dataKey: string
    name: string
    color: keyof typeof PREMIUM_COLORS
    strokeWidth?: number
    dot?: boolean
    dash?: boolean
  }>
  height?: number
  showGrid?: boolean
  showXAxis?: boolean
  showYAxis?: boolean
  showLegend?: boolean
  showTooltip?: boolean
  showBrush?: boolean
  animated?: boolean
  className?: string
  yDomain?: [number | 'auto', number | 'auto']
  referenceLines?: Array<{ value: number; label: string; color: string }>
  referenceAreas?: Array<{ x1: number; x2: number; color: string }>
}

export function PremiumLineChart({
  data,
  lines,
  height = 300,
  showGrid = true,
  showXAxis = true,
  showYAxis = true,
  showLegend = true,
  showTooltip = true,
  showBrush = false,
  animated = true,
  className,
  yDomain = ['auto', 'auto'],
  referenceLines = [],
  referenceAreas = [],
}: PremiumLineChartProps) {
  const [activeLine, setActiveLine] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  if (!data.length) {
    return (
      <div className={cn('h-full w-full flex items-center justify-center', className)} style={{ height }}>
        <div className="text-center text-aegis-text-muted">No data available</div>
      </div>
    )
  }

  return (
    <motion.div
      ref={containerRef}
      className={cn('w-full', className)}
      style={{ height }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <defs>
        {lines.map((line) => (
          <linearGradient key={line.dataKey} id={GRADIENTS[line.color]} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={PREMIUM_COLORS[line.color]} stopOpacity={0.3} />
            <stop offset="100%" stopColor={PREMIUM_COLORS[line.color]} stopOpacity={0} />
          </linearGradient>
        ))}
      </defs>

      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart
          data={data}
          margin={{ top: 10, right: showLegend ? 120 : 10, left: 0, bottom: showXAxis ? 40 : 10 }}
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
            axisLine={{ stroke: '#2a2a2a' }}
            tickLine={false}
            tick={{ fill: '#666666', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
            interval="preserveStartEnd"
            dy={8}
            hide={!showXAxis}
            tickFormatter={(value) => value}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#666666', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
            domain={yDomain}
            hide={!showYAxis}
            width={50}
            orientation="left"
            tickFormatter={(value) => {
              if (value >= 1e9) return `${(value/1e9).toFixed(1)}G`
              if (value >= 1e6) return `${(value/1e6).toFixed(1)}M`
              if (value >= 1e3) return `${(value/1e3).toFixed(1)}K`
              return value.toString()
            }}
          />

          {referenceAreas.map((area, i) => (
            <ReferenceArea
              key={i}
              x1={area.x1}
              x2={area.x2}
              fill={area.color}
              fillOpacity={0.1}
            />
          ))}

          {referenceLines.map((ref, i) => (
            <ReferenceLine
              key={i}
              y={ref.value}
              stroke={ref.color}
              strokeDasharray="4 4"
              strokeWidth={1}
              label={{ value: ref.label, position: 'right', fill: '#666', fontSize: 10 }}
            />
          ))}

          {showTooltip && (
            <Tooltip
              contentStyle={{
                backgroundColor: '#161616',
                border: '1px solid #2a2a2a',
                borderRadius: '12px',
                boxShadow: '0 12px 40px rgba(0, 0, 0, 0.6)',
                padding: '12px 16px',
              }}
              labelStyle={{ color: '#b0b0b0', fontSize: '12px', fontFamily: 'JetBrains Mono, monospace' }}
              formatter={(value: number, name: string) => [
                value >= 1e9 ? `${(value/1e9).toFixed(2)}B` : value >= 1e6 ? `${(value/1e6).toFixed(2)}M` : value >= 1e3 ? `${(value/1e3).toFixed(2)}K` : value.toFixed(2),
                name
              ]}
              itemStyle={{ color: '#ffffff', fontWeight: 500 }}
              animationDuration={200}
            />
          )}

          {showLegend && (
            <Legend
              layout="vertical"
              align="right"
              verticalAlign="top"
              iconType="line"
              formatter={(value) => value}
              wrapperStyle={{ paddingTop: '20px' }}
            />
          )}

          {lines.map((line) => (
            <g key={line.dataKey}>
              <Area
                type="monotone"
                dataKey={line.dataKey}
                stroke={PREMIUM_COLORS[line.color]}
                strokeWidth={line.strokeWidth || 2}
                fill={`url(#${GRADIENTS[line.color]})`}
                isAnimationActive={animated}
                animationDuration={1000}
                animationEasing="ease-out"
                opacity={activeLine === line.dataKey ? 1 : activeLine && activeLine !== line.dataKey ? 0.15 : 1}
                onMouseEnter={() => setActiveLine(line.dataKey)}
                onMouseLeave={() => setActiveLine(null)}
              />
              <Line
                type="monotone"
                dataKey={line.dataKey}
                stroke={PREMIUM_COLORS[line.color]}
                strokeWidth={line.strokeWidth || 2}
                strokeDasharray={line.dash ? '6 4' : '0'}
                dot={line.dot ? { r: 4, strokeWidth: 2 } : false}
                activeDot={{ r: 6, strokeWidth: 3, stroke: PREMIUM_COLORS[line.color] }}
                isAnimationActive={animated}
                animationDuration={1000}
                animationEasing="ease-out"
                name={line.name}
                opacity={activeLine === line.dataKey ? 1 : activeLine && activeLine !== line.dataKey ? 0.3 : 1}
              />
            </g>
          ))}

          {showBrush && (
            <Brush
              dataKey="time"
              height={30}
              stroke={PREMIUM_COLORS.primary}
              fill={PREMIUM_COLORS.primary}
              fillOpacity={0.2}
              startIndex={Math.max(0, data.length - 30)}
              endIndex={data.length - 1}
            />
          )}
        </RechartsLineChart>
      </ResponsiveContainer>

      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-aegis-border/50">
        <span className="text-caption text-aegis-text-muted">Series:</span>
        <div className="flex flex-wrap gap-2">
          {lines.map((line) => (
            <button
              key={line.dataKey}
              onClick={() => setActiveLine(activeLine === line.dataKey ? null : line.dataKey)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-caption font-medium transition-all duration-200',
                activeLine === line.dataKey
                  ? `bg-${line.color}/20 text-${line.color} border border-${line.color}/30`
                  : activeLine && activeLine !== line.dataKey
                  ? 'bg-aegis-bg-tertiary text-aegis-text-muted/50'
                  : 'bg-aegis-bg-tertiary hover:bg-aegis-bg-elevated text-aegis-text-secondary'
              )}
            >
              <span className={cn('w-2.5 h-2.5 rounded-full', `bg-${line.color}`)} />
              {line.name}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

interface PremiumAreaChartProps {
  data: DataPoint[]
  dataKey: string
  name: string
  color?: keyof typeof PREMIUM_COLORS
  height?: number
  showGrid?: boolean
  showXAxis?: boolean
  showYAxis?: boolean
  showTooltip?: boolean
  strokeWidth?: number
  fillOpacity?: number
  className?: string
  yDomain?: [number | 'auto', number | 'auto']
  threshold?: { value: number; color: string; label: string }[]
}

export function PremiumAreaChart({
  data,
  dataKey,
  name,
  color = 'primary',
  height = 250,
  showGrid = true,
  showXAxis = true,
  showYAxis = true,
  showTooltip = true,
  strokeWidth = 2,
  fillOpacity = 0.25,
  className,
  yDomain = ['auto', 'auto'],
  threshold = [],
}: PremiumAreaChartProps) {
  const gradientId = `gradient-${dataKey}`

  if (!data.length) {
    return (
      <div className={cn('h-full w-full flex items-center justify-center', className)} style={{ height }}>
        <div className="text-center text-aegis-text-muted">No data available</div>
      </div>
    )
  }

  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={PREMIUM_COLORS[color]} stopOpacity={fillOpacity} />
          <stop offset="100%" stopColor={PREMIUM_COLORS[color]} stopOpacity={0} />
        </linearGradient>
        {threshold.map((t, i) => (
          <linearGradient key={i} id={`${gradientId}-threshold-${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={t.color} stopOpacity={0.15} />
            <stop offset="100%" stopColor={t.color} stopOpacity={0} />
          </linearGradient>
        ))}
      </defs>

      <ResponsiveContainer width="100%" height="100%">
        <RechartsAreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: showXAxis ? 40 : 10 }}>
          {showGrid && (
            <CartesianGrid strokeDasharray="4 4" stroke="#2a2a2a" vertical={false} horizontal={true} />
          )}

          <XAxis
            dataKey="time"
            axisLine={{ stroke: '#2a2a2a' }}
            tickLine={false}
            tick={{ fill: '#666666', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
            interval="preserveStartEnd"
            dy={8}
            hide={!showXAxis}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#666666', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
            domain={yDomain}
            hide={!showYAxis}
            width={50}
            orientation="left"
          />

          {threshold.map((t, i) => (
            <ReferenceArea key={i} y1={t.value} y2={t.value} fill={t.color} fillOpacity={0.08} />
          ))}

          {showTooltip && (
            <Tooltip
              contentStyle={{
                backgroundColor: '#161616',
                border: '1px solid #2a2a2a',
                borderRadius: '12px',
                boxShadow: '0 12px 40px rgba(0, 0, 0, 0.6)',
                padding: '12px 16px',
              }}
              formatter={(value: number) => [
                value >= 1e9 ? `${(value/1e9).toFixed(2)}B` : value >= 1e6 ? `${(value/1e6).toFixed(2)}M` : value >= 1e3 ? `${(value/1e3).toFixed(2)}K` : value.toFixed(2),
                name
              ]}
            />
          )}

          <Area
            type="monotone"
            dataKey={dataKey}
            stroke={PREMIUM_COLORS[color]}
            strokeWidth={strokeWidth}
            fill={`url(#${gradientId})`}
            isAnimationActive={true}
            animationDuration={1200}
            animationEasing="ease-out"
            name={name}
          />

          {threshold.map((_t, i) => (
            <Area
              key={`threshold-${i}`}
              type="monotone"
              dataKey={dataKey}
              stroke="none"
              fill={`url(#${gradientId}-threshold-${i})`}
              isAnimationActive={true}
              animationDuration={800}
            />
          ))}
        </RechartsAreaChart>
      </ResponsiveContainer>
    </div>
  )
}

interface PremiumBarChartProps {
  data: DataPoint[]
  bars: Array<{
    dataKey: string
    name: string
    color: keyof typeof PREMIUM_COLORS
    radius?: [number, number, number, number]
  }>
  height?: number
  showGrid?: boolean
  showXAxis?: boolean
  showYAxis?: boolean
  showTooltip?: boolean
  showLegend?: boolean
  barSize?: number
  layout?: 'horizontal' | 'vertical'
  stacked?: boolean
  className?: string
  yDomain?: [number | 'auto', number | 'auto']
}

export function PremiumBarChart({
  data,
  bars,
  height = 250,
  showGrid = true,
  showXAxis = true,
  showYAxis = true,
  showTooltip = true,
  showLegend = true,
  barSize = 20,
  layout = 'horizontal',
  stacked = false,
  className,
  yDomain = ['auto', 'auto'],
}: PremiumBarChartProps) {
  const [activeBar, setActiveBar] = useState<string | null>(null)

  if (!data.length) {
    return (
      <div className={cn('h-full w-full flex items-center justify-center', className)} style={{ height }}>
        <div className="text-center text-aegis-text-muted">No data available</div>
      </div>
    )
  }

  const isVertical = layout === 'vertical'

  return (
    <motion.div
      className={cn('w-full', className)}
      style={{ height }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <ResponsiveContainer width="100%" height="100%">
        {isVertical ? (
          <RechartsBarChart
            data={data}
            layout="vertical"
            margin={{ top: 10, right: 0, left: showYAxis ? 60 : 10, bottom: 10 }}
            barSize={barSize}
          >
            {showGrid && <CartesianGrid strokeDasharray="4 4" stroke="#2a2a2a" vertical={true} horizontal={false} />}

            <XAxis
              type="number"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#666666', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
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
              tick={{ fill: '#666666', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
              hide={!showYAxis}
              width={80}
            />

            {showTooltip && (
              <Tooltip
                contentStyle={{
                  backgroundColor: '#161616',
                  border: '1px solid #2a2a2a',
                  borderRadius: '12px',
                  boxShadow: '0 12px 40px rgba(0, 0, 0, 0.6)',
                  padding: '12px 16px',
                }}
                formatter={(value: number, name: string) => [
                  value >= 1e9 ? `${(value/1e9).toFixed(2)}GB` : value >= 1e6 ? `${(value/1e6).toFixed(2)}MB` : value >= 1e3 ? `${(value/1e3).toFixed(2)}KB` : `${value.toFixed(2)}B`,
                  name
                ]}
              />
            )}

            {bars.map((bar, _index) => (
              <Bar
                key={bar.dataKey}
                dataKey={bar.dataKey}
                stackId={stacked ? 'a' : undefined}
                fill={PREMIUM_COLORS[bar.color]}
                radius={bar.radius || [0, 6, 6, 0] as const}
                name={bar.name}
                maxBarSize={barSize}
                isAnimationActive={true}
                animationDuration={800}
                animationEasing="ease-out"
              >
                {data.map((_, i) => (
                  <Cell
                    key={`cell-${bar.dataKey}-${i}`}
                    fill={activeBar === bar.dataKey ? PREMIUM_COLORS[bar.color] : PREMIUM_COLORS[bar.color]}
                    opacity={activeBar && activeBar !== bar.dataKey ? 0.3 : 1}
                  />
                ))}
              </Bar>
            ))}

            {showLegend && (
              <Legend layout="vertical" align="right" verticalAlign="top" wrapperStyle={{ paddingTop: '20px' }} />
            )}
          </RechartsBarChart>
        ) : (
          <RechartsBarChart
            data={data}
            margin={{ top: 10, right: 10, left: 0, bottom: showXAxis ? 40 : 10 }}
            barSize={barSize}
          >
            {showGrid && <CartesianGrid strokeDasharray="4 4" stroke="#2a2a2a" vertical={false} horizontal={true} />}

            <XAxis
              dataKey="time"
              axisLine={{ stroke: '#2a2a2a' }}
              tickLine={false}
              tick={{ fill: '#666666', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
              interval="preserveStartEnd"
              dy={8}
              hide={!showXAxis}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#666666', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
              domain={yDomain}
              hide={!showYAxis}
              width={50}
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
                  borderRadius: '12px',
                  boxShadow: '0 12px 40px rgba(0, 0, 0, 0.6)',
                  padding: '12px 16px',
                }}
                formatter={(value: number, name: string) => [
                  value >= 1e9 ? `${(value/1e9).toFixed(2)}GB` : value >= 1e6 ? `${(value/1e6).toFixed(2)}MB` : value >= 1e3 ? `${(value/1e3).toFixed(2)}KB` : `${value.toFixed(2)}B`,
                  name
                ]}
              />
            )}

            {bars.map((bar) => (
              <Bar
                key={bar.dataKey}
                dataKey={bar.dataKey}
                stackId={stacked ? 'a' : undefined}
                fill={PREMIUM_COLORS[bar.color]}
                radius={bar.radius || [6, 6, 0, 0] as const}
                name={bar.name}
                maxBarSize={barSize}
                isAnimationActive={true}
                animationDuration={800}
                animationEasing="ease-out"
              >
                {data.map((_, i) => (
                  <Cell key={`cell-${bar.dataKey}-${i}`} fill={PREMIUM_COLORS[bar.color]} />
                ))}
              </Bar>
            ))}

            {showLegend && <Legend />}
          </RechartsBarChart>
        )}
      </ResponsiveContainer>

      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-aegis-border/50 flex-wrap">
        <span className="text-caption text-aegis-text-muted">Series:</span>
        <div className="flex flex-wrap gap-2">
          {bars.map((bar) => (
            <button
              key={bar.dataKey}
              onClick={() => setActiveBar(activeBar === bar.dataKey ? null : bar.dataKey)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-caption font-medium transition-all duration-200',
                activeBar === bar.dataKey
                  ? `bg-${bar.color}/20 text-${bar.color} border border-${bar.color}/30`
                  : activeBar && activeBar !== bar.dataKey
                  ? 'bg-aegis-bg-tertiary text-aegis-text-muted/50'
                  : 'bg-aegis-bg-tertiary hover:bg-aegis-bg-elevated text-aegis-text-secondary'
              )}
            >
              <span className={cn('w-3 h-3 rounded', `bg-${bar.color}`)} />
              {bar.name}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

interface PremiumComposedChartProps {
  data: DataPoint[]
  bars: Array<{ dataKey: string; name: string; color: keyof typeof PREMIUM_COLORS }>
  lines: Array<{ dataKey: string; name: string; color: keyof typeof PREMIUM_COLORS; yAxisId?: 'left' | 'right' }>
  height?: number
  showGrid?: boolean
  showTooltip?: boolean
  className?: string
}

export function PremiumComposedChart({
  data,
  bars,
  lines,
  height = 300,
  showGrid = true,
  showTooltip = true,
  className,
}: PremiumComposedChartProps) {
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
        <ComposedChart data={data} margin={{ top: 10, right: 120, left: 0, bottom: 40 }}>
          {showGrid && <CartesianGrid strokeDasharray="4 4" stroke="#2a2a2a" vertical={false} horizontal={true} />}

          <XAxis
            dataKey="time"
            axisLine={{ stroke: '#2a2a2a' }}
            tickLine={false}
            tick={{ fill: '#666666', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
            interval="preserveStartEnd"
            dy={8}
          />

          <YAxis
            yAxisId="left"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#666666', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
            orientation="left"
            width={50}
          />

          <YAxis
            yAxisId="right"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#666666', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
            orientation="right"
            width={50}
          />

          {showTooltip && (
            <Tooltip
              contentStyle={{
                backgroundColor: '#161616',
                border: '1px solid #2a2a2a',
                borderRadius: '12px',
                boxShadow: '0 12px 40px rgba(0, 0, 0, 0.6)',
                padding: '12px 16px',
              }}
            />
          )}

          <Legend layout="vertical" align="right" verticalAlign="top" wrapperStyle={{ paddingTop: '20px' }} />

          {bars.map((bar) => (
            <Bar
              key={bar.dataKey}
              dataKey={bar.dataKey}
              fill={PREMIUM_COLORS[bar.color]}
              radius={[6, 6, 0, 0]}
              name={bar.name}
              yAxisId="left"
              isAnimationActive={true}
              animationDuration={800}
            />
          ))}

          {lines.map((line) => (
            <Line
              key={line.dataKey}
              type="monotone"
              dataKey={line.dataKey}
              stroke={PREMIUM_COLORS[line.color]}
              strokeWidth={2.5}
              dot={{ r: 4, strokeWidth: 2 }}
              activeDot={{ r: 6, strokeWidth: 3 }}
              name={line.name}
              yAxisId={line.yAxisId || 'left'}
              isAnimationActive={true}
              animationDuration={800}
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

interface PremiumDonutChartProps {
  data: Array<{ name: string; value: number; color: keyof typeof PREMIUM_COLORS }>
  height?: number
  innerRadius?: number
  outerRadius?: number
  showTooltip?: boolean
  showLegend?: boolean
  className?: string
  total?: number
  unit?: string
}

export function PremiumDonutChart({
  data,
  height = 250,
  innerRadius = 70,
  outerRadius = 100,
  showTooltip = true,
  showLegend = true,
  className,
  total,
  unit = '',
}: PremiumDonutChartProps) {
  const [activeSegment, setActiveSegment] = useState<string | null>(null)
  const computedTotal = total ?? data.reduce((sum, d) => sum + d.value, 0)

  if (!data.length) {
    return (
      <div className={cn('h-full w-full flex items-center justify-center', className)} style={{ height }}>
        <div className="text-center text-aegis-text-muted">No data available</div>
      </div>
    )
  }

  return (
    <motion.div
      className={cn('w-full flex flex-col items-center', className)}
      style={{ height }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div style={{ width: outerRadius * 2, height: outerRadius * 2 }} className="relative">
        <svg width={outerRadius * 2} height={outerRadius * 2}>
          {data.map((segment, index) => {
            const angle = (segment.value / computedTotal) * 360
            const startAngle = data.slice(0, index).reduce((sum, d) => sum + (d.value / computedTotal) * 360, 0)
            const endAngle = startAngle + angle
            const largeArcFlag = angle > 180 ? 1 : 0

            const startX = outerRadius + outerRadius * Math.sin((startAngle * Math.PI) / 180)
            const startY = outerRadius - outerRadius * Math.cos((startAngle * Math.PI) / 180)
            const endX = outerRadius + outerRadius * Math.sin((endAngle * Math.PI) / 180)
            const endY = outerRadius - outerRadius * Math.cos((endAngle * Math.PI) / 180)

            const innerStartX = outerRadius + innerRadius * Math.sin((startAngle * Math.PI) / 180)
            const innerStartY = outerRadius - innerRadius * Math.cos((startAngle * Math.PI) / 180)
            const innerEndX = outerRadius + innerRadius * Math.sin((endAngle * Math.PI) / 180)
            const innerEndY = outerRadius - innerRadius * Math.cos((endAngle * Math.PI) / 180)

            const path = `
              M ${startX} ${startY}
              A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${endX} ${endY}
              L ${innerEndX} ${innerEndY}
              A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${innerStartX} ${innerStartY}
              Z
            `

            const isActive = activeSegment === segment.name

            return (
              <path
                key={segment.name}
                d={path}
                fill={PREMIUM_COLORS[segment.color]}
                stroke="#000000"
                strokeWidth={2}
                opacity={activeSegment && !isActive ? 0.4 : 1}
                transform={`scale(${isActive ? 1.05 : 1})`}
                transformOrigin={`${outerRadius} ${outerRadius}`}
                style={{
                  transition: 'all 0.3s ease',
                  filter: isActive ? 'drop-shadow(0 0 12px currentColor)' : 'none',
                  cursor: 'pointer',
                }}
                onMouseEnter={() => setActiveSegment(segment.name)}
                onMouseLeave={() => setActiveSegment(null)}
              />
            )
          })}
        </svg>

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div className="text-display-md font-bold text-aegis-text-primary tabular-nums">
              {computedTotal.toLocaleString()}
            </div>
            {unit && <div className="text-caption text-aegis-text-muted">{unit}</div>}
          </div>
        </div>
      </div>

      {showTooltip && activeSegment && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 p-3 rounded-lg bg-aegis-bg-tertiary border border-aegis-border text-center"
          >
            {(() => {
              const segment = data.find(d => d.name === activeSegment)
              if (!segment) return null
              return (
                <>
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <span className={cn('w-3 h-3 rounded-full', `bg-${segment.color}`)} />
                    <span className="text-body font-medium text-aegis-text-primary">{segment.name}</span>
                  </div>
                  <div className="text-heading-sm font-bold text-aegis-text-primary tabular-nums">
                    {segment.value.toLocaleString()}{unit && ` ${unit}`}
                  </div>
                  <div className="text-caption text-aegis-text-muted">
                    {((segment.value / computedTotal) * 100).toFixed(1)}%
                  </div>
                </>
              )
            })()}
          </motion.div>
        </AnimatePresence>
      )}

      {showLegend && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          {data.map((segment) => (
            <button
              key={segment.name}
              onClick={() => setActiveSegment(activeSegment === segment.name ? null : segment.name)}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-caption font-medium transition-all duration-200',
                activeSegment === segment.name
                  ? `bg-${segment.color}/20 text-${segment.color} border border-${segment.color}/30`
                  : activeSegment && activeSegment !== segment.name
                  ? 'bg-aegis-bg-tertiary text-aegis-text-muted/50'
                  : 'bg-aegis-bg-tertiary hover:bg-aegis-bg-elevated text-aegis-text-secondary'
              )}
            >
              <span className={cn('w-2.5 h-2.5 rounded-full', `bg-${segment.color}`)} />
              {segment.name} <span className="text-aegis-text-muted">({((segment.value / computedTotal) * 100).toFixed(1)}%)</span>
            </button>
          ))}
        </div>
      )}
    </motion.div>
  )
}