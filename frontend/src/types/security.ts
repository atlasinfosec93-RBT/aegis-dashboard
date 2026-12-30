export interface SecurityOverview {
  firewall: FirewallStatus
  ssh: SshStatus
  openPorts: OpenPort[]
  updates: SecurityUpdate[]
  auditScore: number
  alerts: SecurityAlert[]
  timestamp: string
}

export interface FirewallStatus {
  active: boolean
  backend: 'ufw' | 'iptables' | 'nftables' | 'firewalld' | 'unknown'
  defaultPolicy: 'allow' | 'deny' | 'reject'
  rules: FirewallRule[]
  logging: boolean
}

export interface FirewallRule {
  id: string
  action: 'allow' | 'deny' | 'reject' | 'limit'
  direction: 'in' | 'out' | 'both'
  protocol: string
  port?: number | string
  source?: string
  destination?: string
  interface?: string
  comment?: string
  enabled: boolean
}

export interface SshStatus {
  running: boolean
  config: SshConfig
  failedLogins: FailedLogin[]
  activeSessions: SshSession[]
}

export interface SshConfig {
  port: number
  permitRootLogin: boolean
  passwordAuthentication: boolean
  pubkeyAuthentication: boolean
  permitEmptyPasswords: boolean
  maxAuthTries: number
  clientAliveInterval: number
  clientAliveCountMax: number
  allowUsers?: string[]
  denyUsers?: string[]
  allowGroups?: string[]
  denyGroups?: string[]
}

export interface FailedLogin {
  ip: string
  user: string
  timestamp: string
  count: number
}

export interface SshSession {
  pid: number
  user: string
  ip: string
  started: string
  idle: string
  command?: string
}

export interface OpenPort {
  port: number
  protocol: 'tcp' | 'udp'
  process: string
  pid: number
  user: string
  command: string
  state: string
  interface: string
}

export interface SecurityUpdate {
  package: string
  currentVersion: string
  newVersion: string
  severity: 'critical' | 'high' | 'medium' | 'low'
  type: 'security' | 'bugfix' | 'enhancement'
  description: string
  cve?: string[]
  rebootRequired: boolean
}

export interface SecurityAlert {
  id: string
  title: string
  description: string
  severity: 'critical' | 'warning' | 'info' | 'success'
  source: string
  timestamp: string
  acknowledged: boolean
  metadata?: Record<string, unknown>
}

export interface AuditResult {
  score: number
  maxScore: number
  passed: number
  failed: number
  warnings: number
  categories: AuditCategory[]
  timestamp: string
}

export interface AuditCategory {
  name: string
  score: number
  maxScore: number
  checks: AuditCheck[]
}

export interface AuditCheck {
  id: string
  title: string
  description: string
  status: 'pass' | 'fail' | 'warning' | 'skip'
  severity: 'critical' | 'high' | 'medium' | 'low'
  remediation?: string
}