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