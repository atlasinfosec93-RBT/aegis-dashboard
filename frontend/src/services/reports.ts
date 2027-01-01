import { api } from './api'
import type { ReportInfo, ReportRequest } from '@/types/api'

const MOCK_DELAY = 500

function mockDelay() {
  return new Promise(resolve => setTimeout(resolve, MOCK_DELAY))
}

export const reportsService = {
  async generateReport(request: ReportRequest): Promise<ReportInfo> {
    await mockDelay()
    return {
      id: `report_${Date.now()}`,
      name: `AEGIS Report ${new Date().toLocaleDateString()}`,
      createdAt: new Date().toISOString(),
      size: 2457600,
      format: request.format,
      sections: request.sections,
      timeRange: request.timeRange,
      status: 'completed',
    }
  },

  async getReports(): Promise<ReportInfo[]> {
    await mockDelay()
    return [
      {
        id: 'report_1703980800000',
        name: 'AEGIS Daily Report 2024-12-30',
        createdAt: '2024-12-30T10:00:00Z',
        size: 2457600,
        format: 'pdf',
        sections: ['overview', 'cpu', 'memory', 'disk', 'network', 'security', 'firewall'],
        timeRange: '24h',
        status: 'completed',
      },
      {
        id: 'report_1703894400000',
        name: 'AEGIS Weekly Report 2024-12-23',
        createdAt: '2024-12-23T10:00:00Z',
        size: 8388608,
        format: 'pdf',
        sections: ['overview', 'cpu', 'memory', 'disk', 'network', 'battery', 'processes', 'security', 'firewall', 'ssh', 'updates', 'audit'],
        timeRange: '7d',
        status: 'completed',
      },
      {
        id: 'report_1703808000000',
        name: 'AEGIS Security Audit 2024-12-22',
        createdAt: '2024-12-22T15:30:00Z',
        size: 1048576,
        format: 'json',
        sections: ['security', 'firewall', 'ssh', 'updates', 'audit'],
        timeRange: '24h',
        status: 'completed',
      },
    ]
  },

  async downloadReport(id: string): Promise<void> {
    await mockDelay()
    const reports = await this.getReports()
    const report = reports.find(r => r.id === id)
    if (!report) throw new Error('Report not found')

    const blob = new Blob([JSON.stringify({ report, generated: new Date().toISOString() }, null, 2)], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${report.name}.${report.format}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(link.href)
  },

  async deleteReport(_id: string): Promise<{ success: boolean }> {
    await mockDelay()
    return { success: true }
  },

  async getScheduledReports(): Promise<Array<{ id: string; name: string; cron: string; sections: string[]; format: string; enabled: boolean }>> {
    await mockDelay()
    return [
      { id: 'sched_1', name: 'Daily Summary', cron: '0 6 * * *', sections: ['overview', 'cpu', 'memory', 'disk', 'network'], format: 'pdf', enabled: true },
      { id: 'sched_2', name: 'Weekly Security', cron: '0 6 * * 1', sections: ['security', 'firewall', 'ssh', 'updates', 'audit'], format: 'pdf', enabled: true },
      { id: 'sched_3', name: 'Monthly Full', cron: '0 6 1 * *', sections: ['overview', 'cpu', 'memory', 'disk', 'network', 'battery', 'processes', 'security', 'firewall', 'ssh', 'updates', 'audit'], format: 'pdf', enabled: false },
    ]
  },
}

export const reportsApi = {
  generate: (request: ReportRequest) => api.post<ReportInfo>('/reports/generate', request),
  getReports: () => api.get<ReportInfo[]>('/reports/history'),
  downloadReport: (id: string) => api.download(`/reports/download/${id}`, `report_${id}.json`),
  deleteReport: (id: string) => api.delete<{ success: boolean }>(`/reports/${id}`),
  getScheduled: () => api.get('/reports/scheduled'),
}