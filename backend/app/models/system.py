
from pydantic import BaseModel, ConfigDict


class CpuCore(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    core: int
    usage: float
    frequency: float


class CpuInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    usage: float
    cores: list[CpuCore]
    frequencies: list[float]
    temperature: float | None = None
    model: str
    vendor: str


class MemoryInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    total: int
    used: int
    free: int
    available: int
    buffers: int
    cached: int
    swap_total: int
    swap_used: int
    swap_free: int
    usage_percent: float


class DiskInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    device: str
    mountpoint: str
    fstype: str
    total: int
    used: int
    free: int
    usage_percent: float
    read_bytes: int
    write_bytes: int
    read_count: int
    write_count: int


class NetworkAddress(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    family: str
    address: str
    netmask: str | None = None
    broadcast: str | None = None


class NetworkStats(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    bytes_sent: int
    bytes_recv: int
    packets_sent: int
    packets_recv: int
    errin: int
    errout: int
    dropin: int
    dropout: int


class NetworkInterface(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str
    addresses: list[NetworkAddress]
    stats: NetworkStats
    is_up: bool
    speed: int
    mtu: int


class NetworkConnection(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    fd: int
    family: int
    type: int
    laddr: str
    raddr: str
    status: str
    pid: int


class NetworkInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    interfaces: list[NetworkInterface]
    connections: list[NetworkConnection]
    bytes_sent: int
    bytes_recv: int
    packets_sent: int
    packets_recv: int


class BatteryInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    percentage: float
    health: float
    status: str
    capacity: int
    design_capacity: int
    cycles: int
    voltage: float
    current: float
    temperature: float | None = None
    time_remaining: int | None = None


class ProcessInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True, extra='allow')

    pid: int
    name: str
    username: str
    cpu_percent: float
    memory_percent: float
    memory_bytes: int
    status: str
    cmdline: str
    create_time: float
    num_threads: int
    ppid: int


class SystemOverview(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    cpu: CpuInfo
    memory: MemoryInfo
    disk: list[DiskInfo]
    network: NetworkInfo
    battery: BatteryInfo | None = None
    uptime: float
    load_average: list[float]
    timestamp: str


class CpuHistoryPoint(BaseModel):
    model_config = ConfigDict(extra='allow')

    time: str
    usage: float


class MemoryHistoryPoint(BaseModel):
    model_config = ConfigDict(extra='allow')

    time: str
    used: int
    available: int
    cached: int
    buffers: int
    swap_used: int


class NetworkHistoryPoint(BaseModel):
    model_config = ConfigDict(extra='allow')

    time: str
    upload: int
    download: int


class DiskHistoryPoint(BaseModel):
    model_config = ConfigDict(extra='allow')

    time: str
    read_bytes: int
    write_bytes: int
