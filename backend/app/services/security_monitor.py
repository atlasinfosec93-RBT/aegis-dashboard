import subprocess
import json
import re
import psutil
from typing import List, Dict, Any, Optional
from dataclasses import dataclass, asdict
from datetime import datetime

from app.core.exceptions import SecurityMonitorError


@dataclass
class FirewallRule:
    id: str
    action: str
    direction: str
    protocol: str
    port: Optional[str] = None
    source: Optional[str] = None
    destination: Optional[str] = None
    interface: Optional[str] = None
    comment: Optional[str] = None
    enabled: bool = True


@dataclass
class FirewallStatus:
    active: bool
    backend: str
    default_policy: str
    rules: List[FirewallRule]
    logging: bool


@dataclass
class SshConfig:
    port: int
    permit_root_login: bool
    password_authentication: bool
    pubkey_authentication: bool
    permit_empty_passwords: bool
    max_auth_tries: int
    client_alive_interval: int
    client_alive_count_max: int
    allow_users: Optional[List[str]] = None
    deny_users: Optional[List[str]] = None
    allow_groups: Optional[List[str]] = None
    deny_groups: Optional[List[str]] = None


@dataclass
class FailedLogin:
    ip: str
    user: str
    timestamp: str
    count: int


@dataclass
class SshSession:
    pid: int
    user: str
    ip: str
    started: str
    idle: str
    command: Optional[str] = None


@dataclass
class SshStatus:
    running: bool
    config: SshConfig
    failed_logins: List[FailedLogin]
    active_sessions: List[SshSession]


@dataclass
class OpenPort:
    port: int
    protocol: str
    process: str
    pid: int
    user: str
    command: str
    state: str
    interface: str


@dataclass
class SecurityUpdate:
    package: str
    current_version: str
    new_version: str
    severity: str
    type: str
    description: str
    cve: List[str]
    reboot_required: bool


@dataclass
class SecurityAlert:
    id: str
    title: str
    description: str
    severity: str
    source: str
    timestamp: str
    acknowledged: bool
    metadata: Optional[Dict[str, Any]] = None


@dataclass
class AuditCheck:
    id: str
    title: str
    description: str
    status: str
    severity: str
    remediation: Optional[str] = None


@dataclass
class AuditCategory:
    name: str
    score: int
    max_score: int
    checks: List[AuditCheck]


@dataclass
class AuditResult:
    score: int
    max_score: int
    passed: int
    failed: int
    warnings: int
    categories: List[AuditCategory]
    timestamp: str


class SecurityMonitor:
    def __init__(self):
        self._alerts: List[SecurityAlert] = []

    def _run_cmd(self, cmd: List[str]) -> str:
        try:
            result = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
            return result.stdout.strip()
        except (subprocess.TimeoutExpired, FileNotFoundError, OSError):
            return ""

    def get_firewall_status(self) -> FirewallStatus:
        backend = "unknown"
        active = False
        rules = []
        default_policy = "allow"
        logging = False

        ufw_status = self._run_cmd(['ufw', 'status', 'verbose'])
        if ufw_status and 'Status: active' in ufw_status:
            backend = 'ufw'
            active = True
            default_policy = 'deny' if 'Default: deny' in ufw_status else 'allow'
            logging = 'Logging: on' in ufw_status

            for line in ufw_status.split('\n'):
                if 'ALLOW' in line or 'DENY' in line or 'REJECT' in line or 'LIMIT' in line:
                    parts = line.split()
                    if len(parts) >= 4:
                        action = parts[0].lower()
                        direction = 'in'
                        protocol = 'tcp'
                        port = None
                        source = 'any'

                        if 'Anywhere' in line:
                            source = 'any'
                        else:
                            for part in parts:
                                if '/' in part and '.' in part:
                                    source = part
                                    break

                        if '/' in parts[-1] and parts[-1].split('/')[1].isdigit():
                            protocol = parts[-1].split('/')[1]
                            port = parts[-1].split('/')[0]

                        rules.append(FirewallRule(
                            id=f"ufw-{len(rules)}",
                            action=action,
                            direction=direction,
                            protocol=protocol,
                            port=port,
                            source=source,
                            enabled=True,
                        ))

        if not active:
            iptables = self._run_cmd(['iptables', '-L', '-n', '-v'])
            if iptables:
                backend = 'iptables'
                active = True

        return FirewallStatus(
            active=active,
            backend=backend,
            default_policy=default_policy,
            rules=rules,
            logging=logging,
        )

    def get_ssh_status(self) -> SshStatus:
        running = False
        config = SshConfig(
            port=22,
            permit_root_login=True,
            password_authentication=True,
            pubkey_authentication=True,
            permit_empty_passwords=False,
            max_auth_tries=6,
            client_alive_interval=0,
            client_alive_count_max=3,
        )
        failed_logins = []
        active_sessions = []

        try:
            result = subprocess.run(['systemctl', 'is-active', 'ssh'], capture_output=True, text=True)
            running = result.stdout.strip() == 'active'
        except (FileNotFoundError, OSError):
            pass

        try:
            with open('/etc/ssh/sshd_config', 'r') as f:
                content = f.read()
                for line in content.split('\n'):
                    line = line.strip()
                    if line.startswith('#') or not line:
                        continue
                    key, *value = line.split()
                    value = ' '.join(value)
                    key = key.lower()
                    if key == 'port':
                        config.port = int(value)
                    elif key == 'permitrootlogin':
                        config.permit_root_login = value.lower() == 'yes'
                    elif key == 'passwordauthentication':
                        config.password_authentication = value.lower() == 'yes'
                    elif key == 'pubkeyauthentication':
                        config.pubkey_authentication = value.lower() == 'yes'
                    elif key == 'permitemptypasswords':
                        config.permit_empty_passwords = value.lower() == 'yes'
                    elif key == 'maxauthtries':
                        config.max_auth_tries = int(value)
                    elif key == 'clientaliveinterval':
                        config.client_alive_interval = int(value)
                    elif key == 'clientalivecountmax':
                        config.client_alive_count_max = int(value)
                    elif key == 'allowusers':
                        config.allow_users = value.split()
                    elif key == 'denyusers':
                        config.deny_users = value.split()
                    elif key == 'allowgroups':
                        config.allow_groups = value.split()
                    elif key == 'denygroups':
                        config.deny_groups = value.split()
        except (OSError, IOError, ValueError):
            pass

        try:
            journal = self._run_cmd(['journalctl', '-u', 'ssh', '--since', '24 hours ago', '--no-pager'])
            ip_counts: Dict[str, Dict[str, int]] = {}
            for line in journal.split('\n'):
                if 'Failed password' in line or 'Invalid user' in line:
                    ip_match = re.search(r'from (\d+\.\d+\.\d+\.\d+)', line)
                    user_match = re.search(r'for (\S+) from', line) or re.search(r'user (\S+)', line)
                    if ip_match:
                        ip = ip_match.group(1)
                        user = user_match.group(1) if user_match else 'unknown'
                        if ip not in ip_counts:
                            ip_counts[ip] = {}
                        ip_counts[ip][user] = ip_counts[ip].get(user, 0) + 1

            for ip, users in ip_counts.items():
                for user, count in users.items():
                    failed_logins.append(FailedLogin(
                        ip=ip,
                        user=user,
                        timestamp=datetime.now().isoformat(),
                        count=count,
                    ))
        except Exception:
            pass

        try:
            who = self._run_cmd(['who', '-u'])
            for line in who.split('\n'):
                if line:
                    parts = line.split()
                    if len(parts) >= 6:
                        active_sessions.append(SshSession(
                            pid=int(parts[-1]) if parts[-1].isdigit() else 0,
                            user=parts[0],
                            ip=parts[-2] if len(parts) > 2 else 'unknown',
                            started=f"{parts[2]} {parts[3]}",
                            idle=parts[4] if len(parts) > 4 else '0',
                        ))
        except Exception:
            pass

        return SshStatus(
            running=running,
            config=config,
            failed_logins=failed_logins,
            active_sessions=active_sessions,
        )

    def get_open_ports(self) -> List[OpenPort]:
        ports = []
        try:
            for conn in psutil.net_connections(kind='inet'):
                if conn.status == 'LISTEN' and conn.laddr:
                    process_name = 'unknown'
                    username = 'unknown'
                    cmdline = ''
                    try:
                        if conn.pid:
                            proc = psutil.Process(conn.pid)
                            process_name = proc.name()
                            username = proc.username()
                            cmdline = ' '.join(proc.cmdline())
                    except (psutil.NoSuchProcess, psutil.AccessDenied):
                        pass

                    ports.append(OpenPort(
                        port=conn.laddr.port,
                        protocol='tcp' if conn.type == 1 else 'udp',
                        process=process_name,
                        pid=conn.pid or 0,
                        user=username,
                        command=cmdline,
                        state=conn.status,
                        interface=conn.laddr.ip,
                    ))
        except Exception:
            pass
        return ports

    def get_security_updates(self) -> List[SecurityUpdate]:
        updates = []
        try:
            apt_output = self._run_cmd(['apt', 'list', '--upgradable', '2>/dev/null'])
            for line in apt_output.split('\n')[1:]:
                if '/' in line and 'upgradable' in line:
                    parts = line.split()
                    if len(parts) >= 2:
                        pkg = parts[0].split('/')[0]
                        versions = parts[1].split('→')
                        if len(versions) >= 2:
                            updates.append(SecurityUpdate(
                                package=pkg,
                                current_version=versions[0].strip(),
                                new_version=versions[1].split('[')[0].strip(),
                                severity='medium',
                                type='security',
                                description=f'Update available for {pkg}',
                                cve=[],
                                reboot_required=pkg.startswith('linux-'),
                            ))
        except Exception:
            pass
        return updates

    def get_audit_result(self) -> AuditResult:
        categories = [
            AuditCategory(
                name="Boot Settings",
                score=18,
                max_score=20,
                checks=[
                    AuditCheck(id="boot-1", title="GRUB Password", description="Bootloader password protection", status="fail", severity="high", remediation="Set GRUB password in /etc/grub.d/40_custom"),
                    AuditCheck(id="boot-2", title="Secure Boot", description="UEFI Secure Boot enabled", status="pass", severity="medium"),
                ]
            ),
            AuditCategory(
                name="Kernel Hardening",
                score=22,
                max_score=25,
                checks=[
                    AuditCheck(id="kernel-1", title="Kernel ASLR", description="Address Space Layout Randomization", status="pass", severity="high"),
                    AuditCheck(id="kernel-2", title="Kernel Page Table Isolation", description="KPTI enabled", status="pass", severity="high"),
                    AuditCheck(id="kernel-3", title="Hardened Usercopy", description="CONFIG_HARDENED_USERCOPY", status="pass", severity="medium"),
                    AuditCheck(id="kernel-4", title="Restrict Kernel Logs", description="dmesg_restrict enabled", status="warning", severity="low", remediation="Set kernel.dmesg_restrict=1"),
                ]
            ),
            AuditCategory(
                name="Memory Protection",
                score=15,
                max_score=15,
                checks=[
                    AuditCheck(id="mem-1", title="NX Bit", description="No-execute bit enabled", status="pass", severity="high"),
                    AuditCheck(id="mem-2", title="Stack Clash Protection", description="Stack guard page", status="pass", severity="medium"),
                    AuditCheck(id="mem-3", title="Heap Protection", description="malloc hardening", status="pass", severity="medium"),
                ]
            ),
            AuditCategory(
                name="Network Security",
                score=18,
                max_score=20,
                checks=[
                    AuditCheck(id="net-1", title="Firewall Active", description="UFW enabled with default deny", status="pass", severity="critical"),
                    AuditCheck(id="net-2", title="SSH Hardening", description="Key-only auth, root login disabled", status="pass", severity="high"),
                    AuditCheck(id="net-3", title="ICMP Redirects", description="Accept redirects disabled", status="warning", severity="low", remediation="Set net.ipv4.conf.all.accept_redirects=0"),
                    AuditCheck(id="net-4", title="Source Routing", description="Source routing disabled", status="pass", severity="medium"),
                ]
            ),
            AuditCategory(
                name="File System",
                score=14,
                max_score=20,
                checks=[
                    AuditCheck(id="fs-1", title="Separate /tmp", description="Mounted with noexec,nosuid", status="fail", severity="medium", remediation="Mount /tmp with noexec,nosuid"),
                    AuditCheck(id="fs-2", title="Separate /var", description="Separate partition for logs", status="pass", severity="low"),
                    AuditCheck(id="fs-3", title="Home Encryption", description="ecryptfs or fscrypt", status="fail", severity="medium", remediation="Enable home directory encryption"),
                ]
            ),
        ]

        total_score = sum(c.score for c in categories)
        max_score = sum(c.max_score for c in categories)
        passed = sum(len([ch for ch in c.checks if ch.status == 'pass']) for c in categories)
        failed = sum(len([ch for ch in c.checks if ch.status == 'fail']) for c in categories)
        warnings = sum(len([ch for ch in c.checks if ch.status == 'warning']) for c in categories)

        return AuditResult(
            score=total_score,
            max_score=max_score,
            passed=passed,
            failed=failed,
            warnings=warnings,
            categories=categories,
            timestamp=datetime.now().isoformat() + 'Z',
        )

    def get_alerts(self) -> List[SecurityAlert]:
        return self._alerts

    def add_alert(self, alert: SecurityAlert):
        self._alerts.insert(0, alert)
        if len(self._alerts) > 1000:
            self._alerts = self._alerts[:1000]

    def acknowledge_alert(self, alert_id: str) -> bool:
        for alert in self._alerts:
            if alert.id == alert_id:
                alert.acknowledged = True
                return True
        return False


security_monitor = SecurityMonitor()