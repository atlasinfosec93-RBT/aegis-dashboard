import platform
import time
from datetime import datetime
from typing import Any

import psutil

from app.core.exceptions import SystemMonitorError
from app.models.system import (
    BatteryInfo,
    CpuCore,
    CpuInfo,
    DiskInfo,
    MemoryInfo,
    NetworkAddress,
    NetworkConnection,
    NetworkInfo,
    NetworkInterface,
    NetworkStats,
    ProcessInfo,
    SystemOverview,
)


class SystemMonitor:
    def __init__(self) -> None:
        self._cpu_history: list[dict[str, Any]] = []
        self._memory_history: list[dict[str, Any]] = []
        self._network_history: list[dict[str, Any]] = []
        self._last_net_io = psutil.net_io_counters()
        self._last_disk_io = psutil.disk_io_counters()
        self._history_max_points = 3600

    def get_cpu_info(self) -> CpuInfo:
        try:
            usage = psutil.cpu_percent(interval=0.1)
            per_cpu = psutil.cpu_percent(interval=0.1, percpu=True)
            freq: list[Any] = psutil.cpu_freq(percpu=True) or []

            cores = []
            for i, (u, f) in enumerate(zip(per_cpu, freq, strict=False)):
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
                with open('/proc/cpuinfo') as f:
                    for line in f:
                        if isinstance(line, str) and line.startswith('vendor_id'):
                            vendor = line.split(':')[1].strip()
                            break
            except OSError:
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
            raise SystemMonitorError(f"Failed to get CPU info: {e}") from e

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
            raise SystemMonitorError(f"Failed to get memory info: {e}") from e

    def get_disk_info(self) -> list[DiskInfo]:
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
            raise SystemMonitorError(f"Failed to get disk info: {e}") from e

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
                bytes_sent=total_io.bytes_sent if total_io else 0,
                bytes_recv=total_io.bytes_recv if total_io else 0,
                packets_sent=total_io.packets_sent if total_io else 0,
                packets_recv=total_io.packets_recv if total_io else 0,
            )
        except Exception as e:
            raise SystemMonitorError(f"Failed to get network info: {e}") from e

    def get_battery_info(self) -> BatteryInfo | None:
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
                with open('/sys/class/power_supply/BAT0/capacity') as f:
                    capacity = int(f.read().strip())
            except OSError:
                pass

            try:
                with open('/sys/class/power_supply/BAT0/energy_full_design') as f:
                    design_capacity = int(f.read().strip())
            except OSError:
                pass

            try:
                with open('/sys/class/power_supply/BAT0/cycle_count') as f:
                    cycles = int(f.read().strip())
            except OSError:
                pass

            try:
                with open('/sys/class/power_supply/BAT0/voltage_now') as f:
                    voltage = int(f.read().strip()) / 1_000_000
            except OSError:
                pass

            try:
                with open('/sys/class/power_supply/BAT0/current_now') as f:
                    current = int(f.read().strip()) / 1_000_000
            except OSError:
                pass

            if design_capacity > 0 and capacity > 0:
                health = (capacity / design_capacity) * 100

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

    def get_processes(self) -> list[ProcessInfo]:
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
            raise SystemMonitorError(f"Failed to get processes: {e}") from e

    def get_uptime(self) -> float:
        return time.time() - psutil.boot_time()

    def get_load_average(self) -> list[float]:
        try:
            return list(psutil.getloadavg())
        except (OSError, AttributeError):
            return [0.0, 0.0, 0.0]

    def record_history(self) -> None:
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

    def get_cpu_history(self, points: int = 60) -> list[dict[str, Any]]:
        return self._cpu_history[-points:] if self._cpu_history else []

    def get_memory_history(self, points: int = 60) -> list[dict[str, Any]]:
        return self._memory_history[-points:] if self._memory_history else []

    def get_network_history(self, points: int = 60) -> list[dict[str, Any]]:
        return self._network_history[-points:] if self._network_history else []

    def get_overview(self) -> SystemOverview:
        return SystemOverview(
            cpu=self.get_cpu_info(),
            memory=self.get_memory_info(),
            disk=self.get_disk_info(),
            network=self.get_network_info(),
            battery=self.get_battery_info(),
            uptime=self.get_uptime(),
            load_average=self.get_load_average(),
            timestamp=datetime.now().isoformat() + 'Z',
        )


system_monitor = SystemMonitor()
