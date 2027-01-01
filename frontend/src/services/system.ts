import { api } from './api'
import type {
  SystemOverview,
  CpuInfo,
  MemoryInfo,
  DiskInfo,
  NetworkInfo,
  BatteryInfo,
  ProcessInfo,
  CpuHistoryPoint,
  MemoryHistoryPoint,
  NetworkHistoryPoint,
} from '@/types/system'

export const systemApi = {
  getOverview: () => api.get<SystemOverview>('/system/overview'),
  getCpu: () => api.get<CpuInfo>('/system/cpu'),
  getMemory: () => api.get<MemoryInfo>('/system/memory'),
  getDisk: () => api.get<DiskInfo[]>('/system/disk'),
  getNetwork: () => api.get<NetworkInfo>('/system/network'),
  getBattery: () => api.get<BatteryInfo | null>('/system/battery'),
  getProcesses: () => api.get<ProcessInfo[]>('/system/processes'),
  getCpuHistory: (range: string) => api.get<CpuHistoryPoint[]>(`/system/cpu/history?range=${range}`),
  getMemoryHistory: (range: string) => api.get<MemoryHistoryPoint[]>(`/system/memory/history?range=${range}`),
  getNetworkHistory: (range: string) => api.get<NetworkHistoryPoint[]>(`/system/network/history?range=${range}`),
  killProcess: (pid: number) => api.post<{ success: boolean }>(`/system/processes/${pid}/kill`),
}