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

const MOCK_DELAY = 300

function mockDelay() {
  return new Promise(resolve => setTimeout(resolve, MOCK_DELAY))
}

function generateMockCpuHistory(): CpuHistoryPoint[] {
  const now = Date.now()
  const data: CpuHistoryPoint[] = []
  for (let i = 59; i >= 0; i--) {
    const time = new Date(now - i * 60000)
    const baseUsage = 15 + Math.sin(i * 0.3) * 10
    const noise = (Math.random() - 0.5) * 8
    data.push({
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      usage: Math.max(0, Math.min(100, baseUsage + noise)),
      core0: Math.max(0, Math.min(100, baseUsage + noise + (Math.random() - 0.5) * 5)),
      core1: Math.max(0, Math.min(100, baseUsage + noise + (Math.random() - 0.5) * 5)),
      core2: Math.max(0, Math.min(100, baseUsage + noise + (Math.random() - 0.5) * 5)),
      core3: Math.max(0, Math.min(100, baseUsage + noise + (Math.random() - 0.5) * 5)),
    })
  }
  return data
}

function generateMockMemoryHistory(): MemoryHistoryPoint[] {
  const now = Date.now()
  const data: MemoryHistoryPoint[] = []
  let used = 3.2 * 1024 * 1024 * 1024
  for (let i = 59; i >= 0; i--) {
    const time = new Date(now - i * 60000)
    used += (Math.random() - 0.45) * 100 * 1024 * 1024
    used = Math.max(2 * 1024 * 1024 * 1024, Math.min(7 * 1024 * 1024 * 1024, used))
    data.push({
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      used,
      available: 8 * 1024 * 1024 * 1024 - used,
      cached: 1.5 * 1024 * 1024 * 1024 + Math.random() * 500 * 1024 * 1024,
      buffers: 200 * 1024 * 1024 + Math.random() * 100 * 1024 * 1024,
      swapUsed: 100 * 1024 * 1024 + Math.random() * 50 * 1024 * 1024,
    })
  }
  return data
}

function generateMockNetworkHistory(): NetworkHistoryPoint[] {
  const now = Date.now()
  const data: NetworkHistoryPoint[] = []
  for (let i = 59; i >= 0; i--) {
    const time = new Date(now - i * 60000)
    data.push({
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      upload: Math.random() * 5 * 1024 * 1024,
      download: Math.random() * 20 * 1024 * 1024,
    })
  }
  return data
}

function generateMockProcesses(): ProcessInfo[] {
  const processes: ProcessInfo[] = []
  const names = ['systemd', 'kthreadd', 'rcu_gp', 'rcu_par_gp', 'kworker', 'mm_percpu_wq', 'ksoftirqd', 'migration', 'cpuhp', 'kdevtmpfs', 'netns', 'rcu_tasks_kthread', 'kauditd', 'kworker', 'oom_reaper', 'writeback', 'kcompactd', 'ksmd', 'khugepaged', 'kintegrityd', 'kblockd', 'blkcg_punt_bio', 'tpm_dev_wq', 'ata_sff', 'md', 'edac-poller', 'watchdogd', 'kworker', 'rpciod', 'xprtiod', 'kworker', 'kswapd', 'ecryptfs-kthre', 'kthrotld', 'acpi_thermal_pm', 'scsi_eh', 'scsi_tmfq', 'kworker', 'ipv6_addrconf', 'kworker', 'kworker', 'kworker', 'kworker', 'kworker', 'kworker', 'kworker', 'kworker', 'kworker', 'kworker']
  const users = ['root', 'systemd+', 'message+', 'syslog', 'www-data', 'mysql', 'redis', 'postgres', 'nginx', 'docker']

  for (let i = 0; i < 80; i++) {
    const cpu = Math.random() * Math.random() * 30
    const mem = Math.random() * Math.random() * 15
    processes.push({
      pid: 1000 + i,
      name: names[i % names.length] + (i >= names.length ? `-${i}` : ''),
      username: users[Math.floor(Math.random() * users.length)],
      cpuPercent: Math.round(cpu * 10) / 10,
      memoryPercent: Math.round(mem * 10) / 10,
      memoryBytes: Math.round(mem / 100 * 8 * 1024 * 1024 * 1024),
      status: ['running', 'sleeping', 'sleeping', 'sleeping', 'idle'][Math.floor(Math.random() * 5)] as ProcessInfo['status'],
      cmdline: `/usr/bin/${names[i % names.length]}`,
      createTime: Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000,
      numThreads: Math.floor(Math.random() * 20) + 1,
      ppid: Math.floor(Math.random() * 100) + 1,
    })
  }

  return processes.sort((a, b) => b.cpuPercent - a.cpuPercent)
}

export const systemService = {
  async getOverview(): Promise<SystemOverview> {
    await mockDelay()
    return {
      cpu: {
        usage: 12.5,
        model: 'Intel(R) Core(TM) i5-6300U CPU @ 2.40GHz',
        vendor: 'GenuineIntel',
        cores: [
          { core: 0, usage: 15.2, frequency: 2400 },
          { core: 1, usage: 8.7, frequency: 2300 },
          { core: 2, usage: 12.1, frequency: 2400 },
          { core: 3, usage: 14.3, frequency: 2300 },
        ],
        frequencies: [2400, 2300, 2400, 2300],
        temperature: 42,
      },
      memory: {
        total: 8 * 1024 * 1024 * 1024,
        used: 4.2 * 1024 * 1024 * 1024,
        free: 1.8 * 1024 * 1024 * 1024,
        available: 3.8 * 1024 * 1024 * 1024,
        buffers: 300 * 1024 * 1024,
        cached: 1.8 * 1024 * 1024 * 1024,
        swapTotal: 2 * 1024 * 1024 * 1024,
        swapUsed: 150 * 1024 * 1024,
        swapFree: 1.85 * 1024 * 1024 * 1024,
        usagePercent: 52.5,
      },
      disk: [
        {
          device: '/dev/nvme0n1p2',
          mountpoint: '/',
          fstype: 'ext4',
          total: 500 * 1024 * 1024 * 1024,
          used: 180 * 1024 * 1024 * 1024,
          free: 320 * 1024 * 1024 * 1024,
          usagePercent: 36,
          readBytes: 2.5 * 1024 * 1024 * 1024,
          writeBytes: 1.2 * 1024 * 1024 * 1024,
          readCount: 150000,
          writeCount: 80000,
        },
        {
          device: '/dev/nvme0n1p1',
          mountpoint: '/boot/efi',
          fstype: 'vfat',
          total: 512 * 1024 * 1024,
          used: 12 * 1024 * 1024,
          free: 500 * 1024 * 1024,
          usagePercent: 2.3,
          readBytes: 50 * 1024 * 1024,
          writeBytes: 2 * 1024 * 1024,
          readCount: 5000,
          writeCount: 100,
        },
      ],
      network: {
        interfaces: [
          {
            name: 'wlp2s0',
            addresses: [
              { family: 'IPv4', address: '192.168.1.42', netmask: '255.255.255.0' },
              { family: 'IPv6', address: 'fe80::a00:27ff:fe4e:66a1' },
            ],
            stats: { bytesSent: 1.2 * 1024 * 1024 * 1024, bytesRecv: 4.5 * 1024 * 1024 * 1024, packetsSent: 8500000, packetsRecv: 12000000, errin: 0, errout: 0, dropin: 0, dropout: 0 },
            isUp: true,
            speed: 866000000,
            mtu: 1500,
          },
          {
            name: 'lo',
            addresses: [
              { family: 'IPv4', address: '127.0.0.1', netmask: '255.0.0.0' },
              { family: 'IPv6', address: '::1' },
            ],
            stats: { bytesSent: 500 * 1024 * 1024, bytesRecv: 500 * 1024 * 1024, packetsSent: 500000, packetsRecv: 500000, errin: 0, errout: 0, dropin: 0, dropout: 0 },
            isUp: true,
            speed: 0,
            mtu: 65536,
          },
        ],
        connections: [],
        bytesSent: 1.2 * 1024 * 1024 * 1024,
        bytesRecv: 5.0 * 1024 * 1024 * 1024,
        packetsSent: 9000000,
        packetsRecv: 12500000,
      },
      battery: {
        percentage: 78,
        health: 92,
        status: 'discharging',
        capacity: 4800,
        designCapacity: 5200,
        cycles: 342,
        voltage: 11.4,
        current: -2.1,
        temperature: 28,
        timeRemaining: 180,
      },
      uptime: 86400 * 3 + 14200,
      loadAverage: [0.52, 0.48, 0.45],
      timestamp: new Date().toISOString(),
    }
  },

  async getCpu(): Promise<CpuInfo> {
    await mockDelay()
    const overview = await this.getOverview()
    return overview.cpu
  },

  async getMemory(): Promise<MemoryInfo> {
    await mockDelay()
    const overview = await this.getOverview()
    return overview.memory
  },

  async getDisk(): Promise<DiskInfo[]> {
    await mockDelay()
    const overview = await this.getOverview()
    return overview.disk
  },

  async getNetwork(): Promise<NetworkInfo> {
    await mockDelay()
    const overview = await this.getOverview()
    return overview.network
  },

  async getBattery(): Promise<BatteryInfo | null> {
    await mockDelay()
    const overview = await this.getOverview()
    return overview.battery || null
  },

  async getProcesses(): Promise<ProcessInfo[]> {
    await mockDelay()
    return generateMockProcesses()
  },

  async getCpuHistory(): Promise<CpuHistoryPoint[]> {
    await mockDelay()
    return generateMockCpuHistory()
  },

  async getMemoryHistory(): Promise<MemoryHistoryPoint[]> {
    await mockDelay()
    return generateMockMemoryHistory()
  },

  async getNetworkHistory(): Promise<NetworkHistoryPoint[]> {
    await mockDelay()
    return generateMockNetworkHistory()
  },

  async killProcess(pid: number): Promise<{ success: boolean }> {
    await mockDelay()
    if (pid === 1) throw new Error('Cannot kill init process')
    return { success: true }
  },
}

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