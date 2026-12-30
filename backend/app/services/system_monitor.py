import psutil
import platform
import time
from typing import List, Dict, Any, Optional
from datetime import datetime
from dataclasses import dataclass, asdict

from app.core.exceptions import SystemMonitorError


@dataclass
class CpuCore:
    core: int
    usage: float
    frequency: float


@dataclass
class CpuInfo:
    usage: float
    cores: List[CpuCore]
    frequencies: List[float]
    temperature: Optional[float]
    model: str
    vendor: str


@dataclass
class MemoryInfo:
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


@dataclass
class DiskInfo:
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


@dataclass
class NetworkAddress:
    family: str
    address: str
    netmask: Optional[str] = None
    broadcast: Optional[str] = None


@dataclass
class NetworkStats:
    bytes_sent: int
    bytes_recv: int
    packets_sent: int
    packets_recv: int
    errin: int
    errout: int
    dropin: int
    dropout: int


@dataclass
class NetworkInterface:
    name: str
    addresses: List[NetworkAddress]
    stats: NetworkStats
    is_up: bool
    speed: int
    mtu: int


@dataclass
class NetworkConnection:
    fd: int
    family: int
    type: int
    laddr: str
    raddr: str
    status: str
    pid: int


@dataclass
class NetworkInfo:
    interfaces: List[NetworkInterface]
    connections: List[NetworkConnection]
    bytes_sent: int
    bytes_recv: int
    packets_sent: int
    packets_recv: int


@dataclass
class BatteryInfo:
    percentage: float
    health: float
    status: str
    capacity: int
    design_capacity: int
    cycles: int
    voltage: float
    current: float
    temperature: Optional[float]
    time_remaining: Optional[int]


@dataclass
class ProcessInfo:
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


class SystemMonitor:
    def __init__(self):
        self._cpu_history: List[Dict[str, Any]] = []
        self._memory_history: List[Dict[str, Any]] = []
        self._network_history: List[Dict[str, Any]] = []
        self._last_net_io = psutil.net_io_counters()
        self._last_disk_io = psutil.disk_io_counters()
        self._history_max_points = 3600

    def get_cpu_info(self) -> CpuInfo:
        try:
            usage = psutil.cpu_percent(interval=0.1)
            per_cpu = psutil.cpu_percent(interval=0.1, percpu=True)
            freq = psutil.cpu_freq(percpu=True)

            cores = []
            for i, (u, f) in enumerate(zip(per_cpu, freq or [])):
                cores.append(CpuCore(core=i, usage=u, frequency=f.current if f else 0))

            frequencies = [f.current for f in freq] if freq else []

            temp = None
            try:
                temps = psutil.sensors_temperatures()
                if temps:
                    for name, entries in temps.items():
                        if 'cpu' in name.lower() or 'core' in name.lower() or 'package' in name.lower():
                            temp = entries[0].current
                            break
            except (AttributeError, OSError):
                pass

            model = platform.processor() or "Unknown"
            vendor = "Unknown"
            try:
                with open('/proc/cpuinfo', 'r') as f:
                    for line in f:
                        if line.startswith('vendor_id'):
                            vendor = line.split(':')[1].strip()
                            break
            except (OSError, IOError):
                pass

            return CpuInfo(
                usage=usage,
                cores=cores,
                frequencies=frequencies,
                temperature=temp,
                model=model,
                vendor=vendor,
            )
        except Exception as e:
            raise SystemMonitorError(f"Failed to get CPU info: {e}")

    def get_memory_info(self) -> MemoryInfo:
        try:
            mem = psutil.virtual_memory()
            swap = psutil.swap_memory()
            return MemoryInfo(
                total=mem.total,
                used=mem.used,
                free=mem.free,
                available=mem.available,
                buffers=mem.buffers,
                cached=mem.cached,
                swap_total=swap.total,
                swap_used=swap.used,
                swap_free=swap.free,
                usage_percent=mem.percent,
            )
        except Exception as e:
            raise SystemMonitorError(f"Failed to get memory info: {e}")

    def get_disk_info(self) -> List[DiskInfo]:
        try:
            disks = []
            partitions = psutil.disk_partitions()
            disk_io = psutil.disk_io_counters(perdisk=True) or {}

            for part in partitions:
                try:
                    usage = psutil.disk_usage(part.mountpoint)
                    device_name = part.device.split('/')[-1]
                    io = disk_io.get(device_name, None)

                    disks.append(DiskInfo(
                        device=part.device,
                        mountpoint=part.mountpoint,
                        fstype=part.fstype,
                        total=usage.total,
                        used=usage.used,
                        free=usage.free,
                        usage_percent=(usage.used / usage.total) * 100 if usage.total > 0 else 0,
                        read_bytes=io.read_bytes if io else 0,
                        write_bytes=io.write_bytes if io else 0,
                        read_count=io.read_count if io else 0,
                        write_count=io.write_count if io else 0,
                    ))
                except (OSError, PermissionError):
                    continue

            return disks
        except Exception as e:
            raise SystemMonitorError(f"Failed to get disk info: {e}")

    def get_network_info(self) -> NetworkInfo:
        try:
            interfaces = []
            net_if_addrs = psutil.net_if_addrs()
            net_if_stats = psutil.net_if_stats()
            net_io = psutil.net_io_counters(pernic=True)

            for name, addrs in net_if_addrs.items():
                stats = net_if_stats.get(name)
                io = net_io.get(name)

                addresses = []
                for addr in addrs:
                    addresses.append(NetworkAddress(
                        family=addr.family.name,
                        address=addr.address,
                        netmask=addr.netmask,
                        broadcast=addr.broadcast,
                    ))

                interfaces.append(NetworkInterface(
                    name=name,
                    addresses=addresses,
                    stats=NetworkStats(
                        bytes_sent=io.bytes_sent if io else 0,
                        bytes_recv=io.bytes_recv if io else 0,
                        packets_sent=io.packets_sent if io else 0,
                        packets_recv=io.packets_recv if io else 0,
                        errin=io.errin if io else 0,
                        errout=io.errout if io else 0,
                        dropin=io.dropin if io else 0,
                        dropout=io.dropout if io else 0,
                    ),
                    is_up=stats.isup if stats else False,
                    speed=stats.speed if stats else 0,
                    mtu=stats.mtu if stats else 0,
                ))

            total_io = psutil.net_io_counters()
            connections = []
            try:
                for conn in psutil.net_connections(kind='inet'):
                    connections.append(NetworkConnection(
                        fd=conn.fd,
                        family=conn.family,
                        type=conn.type,
                        laddr=f"{conn.laddr.ip}:{conn.laddr.port}" if conn.laddr else "",
                        raddr=f"{conn.raddr.ip}:{conn.raddr.port}" if conn.raddr else "",
                        status=conn.status,
                        pid=conn.pid or 0,
                    ))
            except (psutil.AccessDenied, OSError):
                pass

            return NetworkInfo(
                interfaces=interfaces,
                connections=connections,
                bytes_sent=total_io.bytes_sent,
                bytes_recv=total_io.bytes_recv,
                packets_sent=total_io.packets_sent,
                packets_recv=total_io.packets_recv,
            )
        except Exception as e:
            raise SystemMonitorError(f"Failed to get network info: {e}")

    def get_battery_info(self) -> Optional[BatteryInfo]:
        try:
            battery = psutil.sensors_battery()
            if not battery:
                return None

            health = 100.0
            capacity = 0
            design_capacity = 0
            cycles = 0
            voltage = 0.0
            current = 0.0

            try:
                with open('/sys/class/power_supply/BAT0/capacity', 'r') as f:
                    capacity = int(f.read().strip())
            except (OSError, IOError):
                pass

            try:
                with open('/sys/class/power_supply/BAT0/energy_full_design', 'r') as f:
                    design_capacity = int(f.read().strip())
            except (OSError, IOError):
                pass

            try:
                with open('/sys/class/power_supply/BAT0/cycle_count', 'r') as f:
                    cycles = int(f.read().strip())
            except (OSError, IOError):
                pass

            try:
                with open('/sys/class/power_supply/BAT0/voltage_now', 'r') as f:
                    voltage = int(f.read().strip()) / 1_000_000
            except (OSError, IOError):
                pass

            try:
                with open('/sys/class/power_supply/BAT0/current_now', 'r') as f:
                    current = int(f.read().strip()) / 1_000_000
            except (OSError, IOError):
                pass

            if design_capacity > 0 and capacity > 0:
                health = (capacity / design_capacity) * 100

            status_map = {
                psutil.POWER_TIME_UNKNOWN: 'unknown',
                psutil.POWER_TIME_UNLIMITED: 'full',
            }

            status = 'charging' if battery.power_plugged else 'discharging'
            if battery.percent >= 100:
                status = 'full'

            return BatteryInfo(
                percentage=battery.percent,
                health=health,
                status=status,
                capacity=capacity,
                design_capacity=design_capacity,
                cycles=cycles,
                voltage=voltage,
                current=current,
                temperature=None,
                time_remaining=battery.secsleft if battery.secsleft > 0 else None,
            )
        except Exception:
            return None

    def get_processes(self) -> List[ProcessInfo]:
        try:
            processes = []
            for proc in psutil.process_iter(['pid', 'name', 'username', 'cpu_percent', 'memory_percent', 'memory_info', 'status', 'cmdline', 'create_time', 'num_threads', 'ppid']):
                try:
                    info = proc.info
                    memory_bytes = info['memory_info'].rss if info['memory_info'] else 0
                    cmdline = ' '.join(info['cmdline']) if info['cmdline'] else info['name']
                    processes.append(ProcessInfo(
                        pid=info['pid'],
                        name=info['name'] or 'unknown',
                        username=info['username'] or 'unknown',
                        cpu_percent=info['cpu_percent'] or 0.0,
                        memory_percent=info['memory_percent'] or 0.0,
                        memory_bytes=memory_bytes,
                        status=info['status'] or 'unknown',
                        cmdline=cmdline,
                        create_time=info['create_time'] or time.time(),
                        num_threads=info['num_threads'] or 0,
                        ppid=info['ppid'] or 0,
                    ))
                except (psutil.NoSuchProcess, psutil.AccessDenied, KeyError):
                    continue

            processes.sort(key=lambda p: p.cpu_percent, reverse=True)
            return processes
        except Exception as e:
            raise SystemMonitorError(f"Failed to get processes: {e}")

    def get_uptime(self) -> float:
        return time.time() - psutil.boot_time()

    def get_load_average(self) -> List[float]:
        try:
            return list(psutil.getloadavg())
        except (OSError, AttributeError):
            return [0.0, 0.0, 0.0]

    def record_history(self):
        now = datetime.now().isoformat()
        cpu = self.get_cpu_info()
        mem = self.get_memory_info()
        net = self.get_network_info()

        self._cpu_history.append({
            'time': now,
            'usage': cpu.usage,
            **{f'core{i}': c.usage for i, c in enumerate(cpu.cores)}
        })
        self._memory_history.append({
            'time': now,
            'used': mem.used,
            'available': mem.available,
            'cached': mem.cached,
            'buffers': mem.buffers,
            'swap_used': mem.swap_used,
        })
        self._network_history.append({
            'time': now,
            'upload': net.bytes_sent,
            'download': net.bytes_recv,
        })

        for history in [self._cpu_history, self._memory_history, self._network_history]:
            if len(history) > self._history_max_points:
                history.pop(0)

    def get_cpu_history(self, points: int = 60) -> List[Dict[str, Any]]:
        return self._cpu_history[-points:] if self._cpu_history else []

    def get_memory_history(self, points: int = 60) -> List[Dict[str, Any]]:
        return self._memory_history[-points:] if self._memory_history else []

    def get_network_history(self, points: int = 60) -> List[Dict[str, Any]]:
        return self._network_history[-points:] if self._network_history else []

    def get_overview(self) -> Dict[str, Any]:
        return {
            'cpu': asdict(self.get_cpu_info()),
            'memory': asdict(self.get_memory_info()),
            'disk': [asdict(d) for d in self.get_disk_info()],
            'network': asdict(self.get_network_info()),
            'battery': asdict(self.get_battery_info()) if self.get_battery_info() else None,
            'uptime': self.get_uptime(),
            'load_average': self.get_load_average(),
            'timestamp': datetime.now().isoformat() + 'Z',
        }


system_monitor = SystemMonitor()