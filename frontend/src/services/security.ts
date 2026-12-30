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

const MOCK_DELAY = 300

function mockDelay() {
  return new Promise(resolve => setTimeout(resolve, MOCK_DELAY))
}

export const securityService = {
  async getOverview(): Promise<SecurityOverview> {
    await mockDelay()
    return {
      firewall: {
        active: true,
        backend: 'ufw',
        defaultPolicy: 'deny',
        logging: true,
        rules: [
          { id: '1', action: 'allow', direction: 'in', protocol: 'tcp', port: 22, source: '192.168.1.0/24', enabled: true, comment: 'SSH from LAN' },
          { id: '2', action: 'allow', direction: 'in', protocol: 'tcp', port: 80, source: 'any', enabled: true, comment: 'HTTP' },
          { id: '3', action: 'allow', direction: 'in', protocol: 'tcp', port: 443, source: 'any', enabled: true, comment: 'HTTPS' },
          { id: '4', action: 'deny', direction: 'in', protocol: 'any', source: 'any', enabled: true, comment: 'Default deny' },
        ],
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
          { ip: '203.0.113.45', user: 'root', timestamp: new Date(Date.now() - 3600000).toISOString(), count: 5 },
          { ip: '198.51.100.12', user: 'admin', timestamp: new Date(Date.now() - 7200000).toISOString(), count: 3 },
          { ip: '203.0.113.45', user: 'ubuntu', timestamp: new Date(Date.now() - 10800000).toISOString(), count: 2 },
        ],
        activeSessions: [
          { pid: 1234, user: 'admin', ip: '192.168.1.50', started: new Date(Date.now() - 1800000).toISOString(), idle: '00:05', command: '-bash' },
        ],
      },
      openPorts: [
        { port: 22, protocol: 'tcp', process: 'sshd', pid: 1234, user: 'root', command: '/usr/sbin/sshd -D', state: 'LISTEN', interface: '0.0.0.0' },
        { port: 80, protocol: 'tcp', process: 'nginx', pid: 5678, user: 'www-data', command: 'nginx: master process', state: 'LISTEN', interface: '0.0.0.0' },
        { port: 443, protocol: 'tcp', process: 'nginx', pid: 5678, user: 'www-data', command: 'nginx: master process', state: 'LISTEN', interface: '0.0.0.0' },
        { port: 53, protocol: 'udp', process: 'systemd-resolve', pid: 910, user: 'systemd+', command: '/lib/systemd/systemd-resolved', state: 'LISTEN', interface: '127.0.0.53' },
        { port: 631, protocol: 'tcp', process: 'cupsd', pid: 1112, user: 'root', command: '/usr/sbin/cupsd -l', state: 'LISTEN', interface: '127.0.0.1' },
      ],
      updates: [
        { package: 'linux-image-6.5.0', currentVersion: '6.5.0-15', newVersion: '6.5.0-16', severity: 'critical', type: 'security', description: 'Kernel security update', cve: ['CVE-2024-12345', 'CVE-2024-12346'], rebootRequired: true },
        { package: 'openssl', currentVersion: '3.0.11', newVersion: '3.0.12', severity: 'high', type: 'security', description: 'OpenSSL vulnerability fix', cve: ['CVE-2024-56789'], rebootRequired: false },
        { package: 'systemd', currentVersion: '254.1', newVersion: '254.2', severity: 'medium', type: 'security', description: 'systemd security fix', cve: [], rebootRequired: false },
      ],
      auditScore: 87,
      alerts: [
        { id: '1', title: 'Failed SSH login attempts detected', description: '5 failed login attempts from 203.0.113.45 in the last hour', severity: 'warning', source: 'ssh', timestamp: new Date(Date.now() - 1800000).toISOString(), acknowledged: false },
        { id: '2', title: 'New firewall rule added', description: 'Allow rule for port 8080 added by admin', severity: 'info', source: 'firewall', timestamp: new Date(Date.now() - 3600000).toISOString(), acknowledged: true },
        { id: '3', title: 'Security update available', description: 'Critical kernel update (CVE-2024-12345) available', severity: 'critical', source: 'updates', timestamp: new Date(Date.now() - 7200000).toISOString(), acknowledged: false },
        { id: '4', title: 'System audit completed', description: 'Lynis audit score: 87/100', severity: 'success', source: 'audit', timestamp: new Date(Date.now() - 10800000).toISOString(), acknowledged: true },
      ],
      timestamp: new Date().toISOString(),
    }
  },

  async getFirewall(): Promise<FirewallStatus> {
    await mockDelay()
    const overview = await this.getOverview()
    return overview.firewall
  },

  async getSsh(): Promise<SshStatus> {
    await mockDelay()
    const overview = await this.getOverview()
    return overview.ssh
  },

  async getOpenPorts(): Promise<OpenPort[]> {
    await mockDelay()
    const overview = await this.getOverview()
    return overview.openPorts
  },

  async getUpdates(): Promise<SecurityUpdate[]> {
    await mockDelay()
    const overview = await this.getOverview()
    return overview.updates
  },

  async getAudit(): Promise<AuditResult> {
    await mockDelay()
    return {
      score: 87,
      maxScore: 100,
      passed: 142,
      failed: 8,
      warnings: 12,
      categories: [
        {
          name: 'Boot Settings',
          score: 18,
          maxScore: 20,
          checks: [
            { id: 'boot-1', title: 'GRUB password', description: 'Bootloader password protection', status: 'fail', severity: 'high' },
            { id: 'boot-2', title: 'Secure Boot', description: 'UEFI Secure Boot enabled', status: 'pass', severity: 'medium' },
          ],
        },
        {
          name: 'Kernel Hardening',
          score: 22,
          maxScore: 25,
          checks: [
            { id: 'kernel-1', title: 'Kernel ASLR', description: 'Address Space Layout Randomization', status: 'pass', severity: 'high' },
            { id: 'kernel-2', title: 'Kernel page table isolation', description: 'KPTI enabled', status: 'pass', severity: 'high' },
            { id: 'kernel-3', title: 'Hardened usercopy', description: 'CONFIG_HARDENED_USERCOPY', status: 'pass', severity: 'medium' },
            { id: 'kernel-4', title: 'Restrict kernel logs', description: 'dmesg_restrict enabled', status: 'warning', severity: 'low' },
          ],
        },
        {
          name: 'Memory Protection',
          score: 15,
          maxScore: 15,
          checks: [
            { id: 'mem-1', title: 'NX bit', description: 'No-execute bit enabled', status: 'pass', severity: 'high' },
            { id: 'mem-2', title: 'Stack clash protection', description: 'Stack guard page', status: 'pass', severity: 'medium' },
            { id: 'mem-3', title: 'Heap protection', description: 'malloc hardening', status: 'pass', severity: 'medium' },
          ],
        },
        {
          name: 'Network Security',
          score: 18,
          maxScore: 20,
          checks: [
            { id: 'net-1', title: 'Firewall active', description: 'UFW enabled with default deny', status: 'pass', severity: 'critical' },
            { id: 'net-2', title: 'SSH hardening', description: 'Key-only auth, root login disabled', status: 'pass', severity: 'high' },
            { id: 'net-3', title: 'ICMP redirects', description: 'Accept redirects disabled', status: 'warning', severity: 'low' },
            { id: 'net-4', title: 'Source routing', description: 'Source routing disabled', status: 'pass', severity: 'medium' },
          ],
        },
        {
          name: 'File System',
          score: 14,
          maxScore: 20,
          checks: [
            { id: 'fs-1', title: 'Separate /tmp', description: 'Mounted with noexec,nosuid', status: 'fail', severity: 'medium' },
            { id: 'fs-2', title: 'Separate /var', description: 'Separate partition for logs', status: 'pass', severity: 'low' },
            { id: 'fs-3', title: 'Home encryption', description: 'ecryptfs or fscrypt', status: 'fail', severity: 'medium' },
          ],
        },
      ],
      timestamp: new Date().toISOString(),
    }
  },

  async getAlerts(): Promise<SecurityAlert[]> {
    await mockDelay()
    const overview = await this.getOverview()
    return overview.alerts
  },

  async acknowledgeAlert(id: string): Promise<{ success: boolean }> {
    await mockDelay()
    return { success: true }
  },
}

export const securityApi = {
  getOverview: () => api.get<SecurityOverview>('/security/overview'),
  getFirewall: () => api.get<FirewallStatus>('/security/firewall'),
  getSsh: () => api.get<SshStatus>('/security/ssh'),
  getOpenPorts: () => api.get<OpenPort[]>('/security/ports'),
  getUpdates: () => api.get<SecurityUpdate[]>('/security/updates'),
  getAudit: () => api.get<AuditResult>('/security/audit'),
  getAlerts: () => api.get<SecurityAlert[]>('/security/alerts'),
  acknowledgeAlert: (id: string) => api.post<{ success: boolean }>(`/security/alerts/${id}/acknowledge`),
}