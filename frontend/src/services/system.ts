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

// Check if running in static hosting mode (GitHub Pages)
const IS_STATIC_HOSTING = import.meta.env.VITE_STATIC_HOSTING === 'true'

// Mock data for static hosting
const MOCK_OVERVIEW: SystemOverview = {
  cpu: {
    usage: 45,
    cores: Array.from({ length: 8 }, (_, i) => ({ core: i, usage: 30 + Math.random() * 40, frequency: 3200 })),
    frequencies: [3200, 3200, 3200, 3200, 3200, 3200, 3200, 3200],
    temperature: 52,
    model: 'Intel Core i7-12700K',
    vendor: 'GenuineIntel'
  },
  memory: {
    total: 32 * 1024 * 1024 * 1024,
    used: 16 * 1024 * 1024 * 1024,
    free: 16 * 1024 * 1024 * 1024,
    available: 14 * 1024 * 1024 * 1024,
    buffers: 512 * 1024 * 1024,
    cached: 4 * 1024 * 1024 * 1024,
    swapTotal: 8 * 1024 * 1024 * 1024,
    swapUsed: 0,
    swapFree: 8 * 1024 * 1024 * 1024,
    usagePercent: 50
  },
  disk: [
    { device: '/dev/nvme0n1p1', mountpoint: '/', fstype: 'ext4', total: 1000 * 1024 * 1024 * 1024, used: 450 * 1024 * 1024 * 1024, free: 550 * 1024 * 1024 * 1024, usagePercent: 45, readBytes: 1024 * 1024 * 1024, writeBytes: 1024 * 1024 * 512, readCount: 10000, writeCount: 5000 },
    { device: '/dev/nvme0n1p2', mountpoint: '/home', fstype: 'ext4', total: 500 * 1024 * 1024 * 1024, used: 200 * 1024 * 1024 * 1024, free: 300 * 1024 * 1024 * 1024, usagePercent: 40, readBytes: 1024 * 1024 * 512, writeBytes: 1024 * 1024 * 256, readCount: 5000, writeCount: 2500 },
  ],
  network: {
    interfaces: [
      { name: 'eth0', addresses: [{ family: 'inet', address: '192.168.1.100', netmask: '255.255.255.0' }], stats: { bytesSent: 1024 * 1024 * 80, bytesRecv: 1024 * 1024 * 400, packetsSent: 100000, packetsRecv: 200000, errin: 0, errout: 0, dropin: 0, dropout: 0 }, isUp: true, speed: 1000, mtu: 1500 },
      { name: 'wlan0', addresses: [{ family: 'inet', address: '192.168.1.101', netmask: '255.255.255.0' }], stats: { bytesSent: 1024 * 1024 * 20, bytesRecv: 1024 * 1024 * 100, packetsSent: 50000, packetsRecv: 100000, errin: 0, errout: 0, dropin: 0, dropout: 0 }, isUp: true, speed: 300, mtu: 1500 },
    ],
    connections: [],
    bytesSent: 1024 * 1024 * 100,
    bytesRecv: 1024 * 1024 * 500,
    packetsSent: 150000,
    packetsRecv: 300000
  },
  uptime: 86400 * 7,
  loadAverage: [0.5, 0.8, 1.2],
  timestamp: new Date().toISOString(),
  battery: { percentage: 85, health: 95, status: 'discharging', capacity: 85, designCapacity: 100, cycles: 120, voltage: 11.4, current: 0.5, temperature: 35, timeRemaining: 3600 * 5 },
}

const MOCK_CPU: CpuInfo = {
  usage: 45,
  cores: Array.from({ length: 8 }, (_, i) => ({ core: i, usage: 30 + Math.random() * 40, frequency: 3200 })),
  model: 'Intel Core i7-12700K',
  temperature: 52,
  frequencies: [3200, 3200, 3200, 3200, 3200, 3200, 3200, 3200],
  vendor: 'GenuineIntel'
}

const MOCK_MEMORY: MemoryInfo = {
  total: 32 * 1024 * 1024 * 1024,
  used: 16 * 1024 * 1024 * 1024,
  free: 16 * 1024 * 1024 * 1024,
  available: 14 * 1024 * 1024 * 1024,
  buffers: 512 * 1024 * 1024,
  cached: 4 * 1024 * 1024 * 1024,
  swapTotal: 8 * 1024 * 1024 * 1024,
  swapUsed: 0,
  swapFree: 8 * 1024 * 1024 * 1024,
  usagePercent: 50
}

const MOCK_DISK: DiskInfo[] = [
  { device: '/dev/nvme0n1p1', mountpoint: '/', fstype: 'ext4', total: 1000 * 1024 * 1024 * 1024, used: 450 * 1024 * 1024 * 1024, free: 550 * 1024 * 1024 * 1024, usagePercent: 45, readBytes: 1024 * 1024 * 1024, writeBytes: 1024 * 1024 * 512, readCount: 10000, writeCount: 5000 },
  { device: '/dev/nvme0n1p2', mountpoint: '/home', fstype: 'ext4', total: 500 * 1024 * 1024 * 1024, used: 200 * 1024 * 1024 * 1024, free: 300 * 1024 * 1024 * 1024, usagePercent: 40, readBytes: 1024 * 1024 * 512, writeBytes: 1024 * 1024 * 256, readCount: 5000, writeCount: 2500 },
]

const MOCK_NETWORK: NetworkInfo = {
  interfaces: [
    { name: 'eth0', addresses: [{ family: 'inet', address: '192.168.1.100', netmask: '255.255.255.0' }], stats: { bytesSent: 1024 * 1024 * 80, bytesRecv: 1024 * 1024 * 400, packetsSent: 100000, packetsRecv: 200000, errin: 0, errout: 0, dropin: 0, dropout: 0 }, isUp: true, speed: 1000, mtu: 1500 },
    { name: 'wlan0', addresses: [{ family: 'inet', address: '192.168.1.101', netmask: '255.255.255.0' }], stats: { bytesSent: 1024 * 1024 * 20, bytesRecv: 1024 * 1024 * 100, packetsSent: 50000, packetsRecv: 100000, errin: 0, errout: 0, dropin: 0, dropout: 0 }, isUp: true, speed: 300, mtu: 1500 },
  ],
  connections: [],
  bytesSent: 1024 * 1024 * 100,
  bytesRecv: 1024 * 1024 * 500,
  packetsSent: 150000,
  packetsRecv: 300000
}

const MOCK_BATTERY: BatteryInfo = {
  percentage: 85,
  health: 95,
  status: 'discharging',
  capacity: 85,
  designCapacity: 100,
  cycles: 120,
  voltage: 11.4,
  current: 0.5,
  temperature: 35,
  timeRemaining: 3600 * 5,
}

const MOCK_PROCESSES: ProcessInfo[] = [
  { pid: 1, name: 'systemd', username: 'root', cpuPercent: 0.1, memoryPercent: 0.5, memoryBytes: 50 * 1024 * 1024, status: 'running', cmdline: '/sbin/init', createTime: Date.now() - 86400 * 7 * 1000, numThreads: 1, ppid: 0 },
  { pid: 1234, name: 'node', username: 'user', cpuPercent: 12.5, memoryPercent: 8.2, memoryBytes: 2 * 1024 * 1024 * 1024, status: 'running', cmdline: 'node server.js', createTime: Date.now() - 3600 * 1000, numThreads: 8, ppid: 1 },
  { pid: 5678, name: 'firefox', username: 'user', cpuPercent: 5.2, memoryPercent: 15.3, memoryBytes: 4 * 1024 * 1024 * 1024, status: 'running', cmdline: '/usr/lib/firefox/firefox', createTime: Date.now() - 7200 * 1000, numThreads: 20, ppid: 1 },
  { pid: 9012, name: 'code', username: 'user', cpuPercent: 8.7, memoryPercent: 12.1, memoryBytes: 3 * 1024 * 1024 * 1024, status: 'running', cmdline: '/usr/share/code/code', createTime: Date.now() - 1800 * 1000, numThreads: 15, ppid: 1 },
  { pid: 3456, name: 'docker', username: 'root', cpuPercent: 3.4, memoryPercent: 5.6, memoryBytes: 1 * 1024 * 1024 * 1024, status: 'running', cmdline: '/usr/bin/dockerd', createTime: Date.now() - 86400 * 1000, numThreads: 10, ppid: 1 },
]

const MOCK_CPU_HISTORY: CpuHistoryPoint[] = Array.from({ length: 60 }, (_, i) => {
  const time = new Date(Date.now() - (59 - i) * 60000).toISOString()
  const obj: CpuHistoryPoint = { time, usage: 30 + Math.random() * 40 }
  for (let c = 0; c < 8; c++) obj[`core${c}`] = 20 + Math.random() * 50
  return obj
})

const MOCK_MEMORY_HISTORY: MemoryHistoryPoint[] = Array.from({ length: 60 }, (_, i) => ({
  time: new Date(Date.now() - (59 - i) * 60000).toISOString(),
  used: 12 * 1024 * 1024 * 1024 + Math.random() * 4 * 1024 * 1024 * 1024,
  available: 14 * 1024 * 1024 * 1024 - Math.random() * 2 * 1024 * 1024 * 1024,
  cached: 4 * 1024 * 1024 * 1024,
  buffers: 512 * 1024 * 1024,
  swapUsed: 0,
}))

const MOCK_NETWORK_HISTORY: NetworkHistoryPoint[] = Array.from({ length: 60 }, (_, i) => ({
  time: new Date(Date.now() - (59 - i) * 60000).toISOString(),
  upload: Math.random() * 1024 * 1024,
  download: Math.random() * 1024 * 1024 * 5,
}))

async function mockDelay() {
  return new Promise(resolve => setTimeout(resolve, 300))
}

export const systemApi = {
  getOverview: async () => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_OVERVIEW
    }
    return api.get<SystemOverview>('/system/overview')
  },
  getCpu: async () => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_CPU
    }
    return api.get<CpuInfo>('/system/cpu')
  },
  getMemory: async () => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_MEMORY
    }
    return api.get<MemoryInfo>('/system/memory')
  },
  getDisk: async () => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_DISK
    }
    return api.get<DiskInfo[]>('/system/disk')
  },
  getNetwork: async () => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_NETWORK
    }
    return api.get<NetworkInfo>('/system/network')
  },
  getBattery: async () => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_BATTERY
    }
    return api.get<BatteryInfo | null>('/system/battery')
  },
  getProcesses: async () => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_PROCESSES
    }
    return api.get<ProcessInfo[]>('/system/processes')
  },
  getCpuHistory: async (range: string) => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_CPU_HISTORY
    }
    return api.get<CpuHistoryPoint[]>(`/system/cpu/history?range=${range}`)
  },
  getMemoryHistory: async (range: string) => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_MEMORY_HISTORY
    }
    return api.get<MemoryHistoryPoint[]>(`/system/memory/history?range=${range}`)
  },
  getNetworkHistory: async (range: string) => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return MOCK_NETWORK_HISTORY
    }
    return api.get<NetworkHistoryPoint[]>(`/system/network/history?range=${range}`)
  },
  killProcess: async (pid: number) => {
    if (IS_STATIC_HOSTING) {
      await mockDelay()
      return { success: true }
    }
    return api.post<{ success: boolean }>(`/system/processes/${pid}/kill`)
  },
}