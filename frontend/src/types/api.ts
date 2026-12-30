export interface ApiResponse<T> {
  data: T
  success: boolean
  message?: string
  timestamp: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface ApiError {
  code: string
  message: string
  details?: Record<string, unknown>
  timestamp: string
}

export interface WebSocketMessage<T = unknown> {
  type: string
  payload: T
  timestamp: string
}

export interface SystemMetricsMessage {
  cpu: number
  memory: number
  disk: number
  network: { upload: number; download: number }
  timestamp: string
}

export interface SecurityAlertMessage {
  alert: import('./security').SecurityAlert
}

export interface ProcessListMessage {
  processes: import('./system').ProcessInfo[]
}

export type WebSocketEventMap = {
  'system:metrics': SystemMetricsMessage
  'security:alert': SecurityAlertMessage
  'processes:update': ProcessListMessage
  'connection:status': { connected: boolean }
  'error': { message: string; code: string }
}

export interface ReportRequest {
  timeRange: '1h' | '6h' | '24h' | '7d' | '30d' | 'custom'
  startDate?: string
  endDate?: string
  sections: ReportSection[]
  format: 'pdf' | 'json' | 'csv'
}

export type ReportSection =
  | 'overview'
  | 'cpu'
  | 'memory'
  | 'disk'
  | 'network'
  | 'battery'
  | 'processes'
  | 'security'
  | 'firewall'
  | 'ssh'
  | 'updates'
  | 'audit'

export interface ReportInfo {
  id: string
  name: string
  createdAt: string
  size: number
  format: 'pdf' | 'json' | 'csv'
  sections: ReportSection[]
  timeRange: string
  status: 'pending' | 'completed' | 'failed'
}

export interface Settings {
  general: GeneralSettings
  monitoring: MonitoringSettings
  notifications: NotificationSettings
  security: SecuritySettings
}

export interface GeneralSettings {
  refreshInterval: number
  theme: 'dark' | 'light' | 'system'
  language: string
  timezone: string
  compactMode: boolean
}

export interface MonitoringSettings {
  enabledMetrics: string[]
  cpuThreshold: number
  memoryThreshold: number
  diskThreshold: number
  networkThreshold: number
  batteryThreshold: number
  historyRetention: number
}

export interface NotificationSettings {
  desktopEnabled: boolean
  soundEnabled: boolean
  emailWebhook?: string
  alertThresholds: {
    critical: boolean
    warning: boolean
    info: boolean
    success: boolean
  }
}

export interface SecuritySettings {
  apiKey?: string
  allowedOrigins: string[]
  wsAuthRequired: boolean
  rateLimit: number
}