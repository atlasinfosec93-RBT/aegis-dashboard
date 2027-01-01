import { api } from './api'
import type {
  SecurityOverview,
  FirewallStatus,
  SshStatus,
  OpenPort,
  SecurityUpdate,
  SecurityAlert,
  AuditResult,
} from '@/types/security'

// Check if running in static hosting mode (GitHub Pages)
const IS_STATIC_HOSTING = import.meta.env.VITE_STATIC_HOSTING === 'true'

// Mock data for static hosting
const MOCK_SECURITY_OVERVIEW: SecurityOverview = {
  firewall: {
    active: true,
    backend: 'ufw',
    defaultPolicy: 'deny',
    rules: [
      { id: '1', action: 'allow', direction: 'in', protocol: 'tcp', port: 22, enabled: true },
      { id: '2', action: 'allow', direction: 'in', protocol: 'tcp', port: 80, enabled: true },
      { id: '3', action: 'allow', direction: 'in', protocol: 'tcp', port: 443, enabled: true },
      { id: '4', action: 'deny', direction: 'in', protocol: 'all', port: 0, enabled: true },
    ],
    logging: true
  },
  ssh: {
    running: true,
    config: {
      port: 22,
      permitRootLogin: false,
      passwordAuthentication: false,
      pubkeyAuthentication: true,
      permitEmptyPasswords: false,
      maxAuthTries: 3,
      clientAliveInterval: 300,
      clientAliveCountMax: 2,
    },
    failedLogins: [
      { ip: '10.0.0.12', user: 'root', timestamp: '2024-12-28T08:15:00Z', count: 12 },
    ],
    activeSessions: [
      { pid: 12345, user: 'admin', ip: '192.168.1.50', started: '2024-12-28T09:30:00Z', idle: '0m', command: 'bash' },
    ]
  },
  openPorts: [
    { port: 22, protocol: 'tcp', process: 'sshd', pid: 1234, user: 'root', command: '/usr/sbin/sshd', state: 'listening', interface: '0.0.0.0' },
    { port: 80, protocol: 'tcp', process: 'nginx', pid: 5678, user: 'www-data', command: 'nginx: master process', state: 'listening', interface: '0.0.0.0' },
    { port: 443, protocol: 'tcp', process: 'nginx', pid: 5678, user: 'www-data', command: 'nginx: master process', state: 'listening', interface: '0.0.0.0' },
    { port: 3306, protocol: 'tcp', process: 'mysqld', pid: 9012, user: 'mysql', command: '/usr/sbin/mysqld', state: 'listening', interface: '127.0.0.1' },
    { port: 5432, protocol: 'tcp', process: 'postgres', pid: 3456, user: 'postgres', command: '/usr/lib/postgresql/16/bin/postgres', state: 'listening', interface: '127.0.0.1' },
    { port: 6379, protocol: 'tcp', process: 'redis-server', pid: 7890, user: 'redis', command: '/usr/bin/redis-server', state: 'listening', interface: '127.0.0.1' },
    { port: 8000, protocol: 'tcp', process: 'python', pid: 2345, user: 'user', command: 'python -m uvicorn main:app', state: 'listening', interface: '127.0.0.1' },
    { port: 5173, protocol: 'tcp', process: 'node', pid: 6789, user: 'user', command: 'node vite', state: 'listening', interface: '127.0.0.1' },
  ],
  updates: [
    { package: 'openssl', currentVersion: '3.0.2-0ubuntu1.9', newVersion: '3.0.2-0ubuntu1.10', severity: 'critical', type: 'security', description: 'OpenSSL vulnerability', cve: ['CVE-2024-5535'], rebootRequired: false },
    { package: 'curl', currentVersion: '8.5.0-2ubuntu1', newVersion: '8.5.0-2ubuntu1.1', severity: 'high', type: 'security', description: 'curl certificate validation bypass', cve: ['CVE-2024-1234'], rebootRequired: false },
    { package: 'systemd', currentVersion: '255.4-1ubuntu8.1', newVersion: '255.4-1ubuntu8.2', severity: 'medium', type: 'security', description: 'systemd privilege escalation', cve: ['CVE-2024-5678'], rebootRequired: true },
  ],
  auditScore: 87,
  alerts: [
    { id: 'alert_1', title: 'Failed SSH login attempts', description: '12 failed login attempts from 10.0.0.12 in the last hour', severity: 'warning', source: 'ssh', timestamp: '2024-12-28T09:00:00Z', acknowledged: false },
    { id: 'alert_2', title: 'Firewall rule triggered', description: 'Rule "Block Suspicious IPs" blocked 89 connections', severity: 'info', source: 'firewall', timestamp: '2024-12-28T08:30:00Z', acknowledged: true },
    { id: 'alert_3', title: 'Critical security update available', description: 'OpenSSL CVE-2024-5535 requires immediate attention', severity: 'critical', source: 'updates', timestamp: '2024-12-28T07:00:00Z', acknowledged: false },
    { id: 'alert_4', title: 'New device on network', description: 'Unknown device 192.168.1.200 connected to network', severity: 'info', source: 'network', timestamp: '2024-12-27T18:00:00Z', acknowledged: true },
    { id: 'alert_5', title: 'Disk usage warning', description: '/home partition at 85% capacity', severity: 'warning', source: 'system', timestamp: '2024-12-27T15:30:00Z', acknowledged: false },
  ],
  timestamp: new Date().toISOString(),
}

const MOCK_FIREWALL: FirewallStatus = {
  active: true,
  backend: 'ufw',
  defaultPolicy: 'deny',
  rules: [
    { id: '1', action: 'allow', direction: 'in', protocol: 'tcp', port: 22, enabled: true },
    { id: '2', action: 'allow', direction: 'in', protocol: 'tcp', port: 80, enabled: true },
    { id: '3', action: 'allow', direction: 'in', protocol: 'tcp', port: 443, enabled: true },
    { id: '4', action: 'deny', direction: 'in', protocol: 'all', port: 0, enabled: true },
  ],
  logging: true
}

const MOCK_SSH: SshStatus = {
  running: true,
  config: {
    port: 22,
    permitRootLogin: false,
    passwordAuthentication: false,
    pubkeyAuthentication: true,
    permitEmptyPasswords: false,
    maxAuthTries: 3,
    clientAliveInterval: 300,
    clientAliveCountMax: 2,
  },
  failedLogins: [
    { ip: '10.0.0.12', user: 'root', timestamp: '2024-12-28T08:15:00Z', count: 12 },
  ],
  activeSessions: [
    { pid: 12345, user: 'admin', ip: '192.168.1.50', started: '2024-12-28T09:30:00Z', idle: '0m', command: 'bash' },
  ]
}

const MOCK_OPEN_PORTS: OpenPort[] = [
  { port: 22, protocol: 'tcp', process: 'sshd', pid: 1234, user: 'root', command: '/usr/sbin/sshd', state: 'listening', interface: '0.0.0.0' },
  { port: 80, protocol: 'tcp', process: 'nginx', pid: 5678, user: 'www-data', command: 'nginx: master process', state: 'listening', interface: '0.0.0.0' },
  { port: 443, protocol: 'tcp', process: 'nginx', pid: 5678, user: 'www-data', command: 'nginx: master process', state: 'listening', interface: '0.0.0.0' },
  { port: 3306, protocol: 'tcp', process: 'mysqld', pid: 9012, user: 'mysql', command: '/usr/sbin/mysqld', state: 'listening', interface: '127.0.0.1' },
  { port: 5432, protocol: 'tcp', process: 'postgres', pid: 3456, user: 'postgres', command: '/usr/lib/postgresql/16/bin/postgres', state: 'listening', interface: '127.0.0.1' },
  { port: 6379, protocol: 'tcp', process: 'redis-server', pid: 7890, user: 'redis', command: '/usr/bin/redis-server', state: 'listening', interface: '127.0.0.1' },
  { port: 8000, protocol: 'tcp', process: 'python', pid: 2345, user: 'user', command: 'python -m uvicorn main:app', state: 'listening', interface: '127.0.0.1' },
  { port: 5173, protocol: 'tcp', process: 'node', pid: 6789, user: 'user', command: 'node vite', state: 'listening', interface: '127.0.0.1' },
]

const MOCK_UPDATES: SecurityUpdate[] = [
  { package: 'openssl', currentVersion: '3.0.2-0ubuntu1.9', newVersion: '3.0.2-0ubuntu1.10', severity: 'critical', type: 'security', description: 'OpenSSL vulnerability', cve: ['CVE-2024-5535'], rebootRequired: false },
  { package: 'curl', currentVersion: '8.5.0-2ubuntu1', newVersion: '8.5.0-2ubuntu1.1', severity: 'high', type: 'security', description: 'curl certificate validation bypass', cve: ['CVE-2024-1234'], rebootRequired: false },
  { package: 'systemd', currentVersion: '255.4-1ubuntu8.1', newVersion: '255.4-1ubuntu8.2', severity: 'medium', type: 'security', description: 'systemd privilege escalation', cve: ['CVE-2024-5678'], rebootRequired: true },
]

const MOCK_ALERTS: SecurityAlert[] = [
  { id: 'alert_1', title: 'Failed SSH login attempts', description: '12 failed login attempts from 10.0.0.12 in the last hour', severity: 'warning', source: 'ssh', timestamp: '2024-12-28T09:00:00Z', acknowledged: false },
  { id: 'alert_2', title: 'Firewall rule triggered', description: 'Rule "Block Suspicious IPs" blocked 89 connections', severity: 'info', source: 'firewall', timestamp: '2024-12-28T08:30:00Z', acknowledged: true },
  { id: 'alert_3', title: 'Critical security update available', description: 'OpenSSL CVE-2024-5535 requires immediate attention', severity: 'critical', source: 'updates', timestamp: '2024-12-28T07:00:00Z', acknowledged: false },
  { id: 'alert_4', title: 'New device on network', description: 'Unknown device 192.168.1.200 connected to network', severity: 'info', source: 'network', timestamp: '2024-12-27T18:00:00Z', acknowledged: true },
  { id: 'alert_5', title: 'Disk usage warning', description: '/home partition at 85% capacity', severity: 'warning', source: 'system', timestamp: '2024-12-27T15:30:00Z', acknowledged: false },
]

const MOCK_AUDIT: AuditResult = {
  score: 87,
  maxScore: 100,
  passed: 34,
  failed: 5,
  warnings: 3,
  categories: [
    { name: 'Authentication', score: 25, maxScore: 30, checks: [
      { id: 'auth-1', title: 'SSH root login disabled', description: 'Root login via SSH is disabled', status: 'pass', severity: 'critical' },
      { id: 'auth-2', title: 'Password policies enforced', description: 'Strong password requirements are in place', status: 'pass', severity: 'high' },
      { id: 'auth-3', title: 'Public key authentication required', description: 'SSH requires public key authentication', status: 'pass', severity: 'critical' },
    ]},
    { name: 'Firewall', score: 20, maxScore: 25, checks: [
      { id: 'fw-1', title: 'Firewall enabled', description: 'UFW firewall is active', status: 'pass', severity: 'critical' },
      { id: 'fw-2', title: 'Default deny policy', description: 'Default incoming policy is deny', status: 'pass', severity: 'high' },
      { id: 'fw-3', title: 'Fail2ban configured', description: 'Intrusion prevention is active', status: 'fail', severity: 'high' },
    ]},
    { name: 'System', score: 18, maxScore: 20, checks: [
      { id: 'sys-1', title: 'Automatic updates enabled', description: 'Unattended upgrades configured', status: 'pass', severity: 'high' },
      { id: 'sys-2', title: 'Audit logging enabled', description: 'System audit logging is active', status: 'pass', severity: 'medium' },
      { id: 'sys-3', title: 'Kernel hardening', description: 'Kernel parameters hardened', status: 'warning', severity: 'medium' },
    ]},
    { name: 'Network', score: 14, maxScore: 15, checks: [
      { id: 'net-1', title: 'Unused ports closed', description: 'Only necessary ports are open', status: 'fail', severity: 'medium' },
      { id: 'net-2', title: 'AppArmor profiles loaded', description: 'Mandatory access control active', status: 'warning', severity: 'low' },
    ]},
    { name: 'Backup', score: 10, maxScore: 10, checks: [
      { id: 'bk-1', title: 'Backup encryption', description: 'Backups are encrypted at rest', status: 'fail', severity: 'high' },
    ]},
  ],
  timestamp: new Date().toISOString(),
}

async function mockDelay() {
  return new Promise(resolve => setTimeout(resolve, 300))
}

export const securityApi = {
  getOverview: async () => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_SECURITY_OVERVIEW
    }
    return api.get<SecurityOverview>('/security/overview')
  },
  getFirewall: async () => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_FIREWALL
    }
    return api.get<FirewallStatus>('/security/firewall')
  },
  getSsh: async () => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_SSH
    }
    return api.get<SshStatus>('/security/ssh')
  },
  getOpenPorts: async () => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_OPEN_PORTS
    }
    return api.get<OpenPort[]>('/security/ports')
  },
  getUpdates: async () => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_UPDATES
    }
    return api.get<SecurityUpdate[]>('/security/updates')
  },
  getAudit: async () => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_AUDIT
    }
    return api.get<AuditResult>('/security/audit')
  },
  getAlerts: async () => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_ALERTS
    }
    return api.get<SecurityAlert[]>('/security/alerts')
  },
  acknowledgeAlert: async (id: string) => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return { success: true }
    }
    return api.post<{ success: boolean }>(`/security/alerts/${id}/acknowledge`)
  },
}