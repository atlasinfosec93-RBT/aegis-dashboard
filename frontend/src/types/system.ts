export interface SystemOverview {
  cpu: CpuInfo
  memory: MemoryInfo
  disk: DiskInfo[]
  network: NetworkInfo
  battery?: BatteryInfo
  uptime: number
  loadAverage: number[]
  timestamp: string
}

export interface CpuInfo {
  usage: number
  cores: CpuCore[]
  frequencies: number[]
  temperature?: number
  model: string
  vendor: string
}

export interface CpuCore {
  core: number
  usage: number
  frequency: number
}

export interface MemoryInfo {
  total: number
  used: number
  free: number
  available: number
  buffers: number
  cached: number
  swapTotal: number
  swapUsed: number
  swapFree: number
  usagePercent: number
}

export interface DiskInfo {
  device: string
  mountpoint: string
  fstype: string
  total: number
  used: number
  free: number
  usagePercent: number
  readBytes: number
  writeBytes: number
  readCount: number
  writeCount: number
}

export interface NetworkInfo {
  interfaces: NetworkInterface[]
  connections: NetworkConnection[]
  bytesSent: number
  bytesRecv: number
  packetsSent: number
  packetsRecv: number
}

export interface NetworkInterface {
  name: string
  addresses: NetworkAddress[]
  stats: NetworkStats
  isUp: boolean
  speed: number
  mtu: number
}

export interface NetworkAddress {
  family: string
  address: string
  netmask?: string
  broadcast?: string
}

export interface NetworkStats {
  bytesSent: number
  bytesRecv: number
  packetsSent: number
  packetsRecv: number
  errin: number
  errout: number
  dropin: number
  dropout: number
}

export interface NetworkConnection {
  fd: number
  family: number
  type: number
  laddr: string
  raddr: string
  status: string
  pid: number
}

export interface BatteryInfo {
  percentage: number
  health: number
  status: 'charging' | 'discharging' | 'full' | 'unknown'
  capacity: number
  designCapacity: number
  cycles: number
  voltage: number
  current: number
  temperature?: number
  timeRemaining?: number
}

export interface ProcessInfo {
  pid: number
  name: string
  username: string
  cpuPercent: number
  memoryPercent: number
  memoryBytes: number
  status: string
  cmdline: string
  createTime: number
  numThreads: number
  ppid: number
  [key: string]: string | number | undefined
}

export interface CpuHistoryPoint {
  time: string
  usage: number
  [key: `core${number}`]: number
  [key: string]: string | number
}

export interface MemoryHistoryPoint {
  time: string
  used: number
  available: number
  cached: number
  buffers: number
  swapUsed: number
  [key: string]: string | number
}

export interface NetworkHistoryPoint {
  time: string
  upload: number
  download: number
  [key: string]: string | number
}

export interface DiskHistoryPoint {
  time: string
  readBytes: number
  writeBytes: number
  [key: string]: string | number
}

export interface DataPoint {
  time: string
  [key: string]: string | number | undefined
}