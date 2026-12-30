import json
import os
from typing import List, Dict, Any, Optional
from dataclasses import dataclass, asdict
from datetime import datetime
from pathlib import Path

from app.core.exceptions import SecurityMonitorError
from app.services.system_monitor import system_monitor
from app.services.security_monitor import security_monitor


@dataclass
class ReportInfo:
    id: str
    name: str
    created_at: str
    size: int
    format: str
    sections: List[str]
    time_range: str
    status: str


class ReportsService:
    def __init__(self):
        self.data_dir = Path("/var/lib/aegis/reports")
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self._reports: List[ReportInfo] = []
        self._load_reports()

    def _load_reports(self):
        for file in self.data_dir.glob("*.json"):
            try:
                with open(file, 'r') as f:
                    data = json.load(f)
                    if isinstance(data, dict) and 'id' in data:
                        self._reports.append(ReportInfo(**data))
            except (json.JSONDecodeError, KeyError):
                continue
        self._reports.sort(key=lambda r: r.created_at, reverse=True)

    def generate_report(self, time_range: str, sections: List[str], format: str) -> ReportInfo:
        report_id = f"report_{int(datetime.now().timestamp() * 1000)}"
        timestamp = datetime.now().isoformat() + 'Z'

        data = {
            "id": report_id,
            "name": f"AEGIS Report {datetime.now().strftime('%Y-%m-%d %H:%M')}",
            "created_at": timestamp,
            "time_range": time_range,
            "sections": sections,
            "format": format,
            "status": "completed",
            "data": {}
        }

        if 'overview' in sections or 'cpu' in sections or 'memory' in sections or 'disk' in sections or 'network' in sections or 'battery' in sections:
            data['data']['system'] = system_monitor.get_overview()

        if 'processes' in sections:
            data['data']['processes'] = [asdict(p) for p in system_monitor.get_processes()]

        if 'security' in sections or 'firewall' in sections or 'ssh' in sections or 'updates' in sections or 'audit' in sections:
            data['data']['security'] = {
                'firewall': asdict(security_monitor.get_firewall_status()),
                'ssh': asdict(security_monitor.get_ssh_status()),
                'open_ports': [asdict(p) for p in security_monitor.get_open_ports()],
                'updates': [asdict(u) for u in security_monitor.get_security_updates()],
                'audit': asdict(security_monitor.get_audit_result()),
                'alerts': [asdict(a) for a in security_monitor.get_alerts()],
            }

        if format == 'json':
            content = json.dumps(data, indent=2, default=str)
        elif format == 'csv':
            content = self._generate_csv(data)
        else:
            content = json.dumps(data, indent=2, default=str)

        file_path = self.data_dir / f"{report_id}.{format}"
        with open(file_path, 'w') as f:
            f.write(content)

        size = file_path.stat().st_size
        report = ReportInfo(
            id=report_id,
            name=data["name"],
            created_at=timestamp,
            size=size,
            format=format,
            sections=sections,
            time_range=time_range,
            status="completed",
        )
        self._reports.insert(0, report)
        return report

    def _generate_csv(self, data: Dict[str, Any]) -> str:
        lines = []
        lines.append("section,key,value")
        for section, content in data.get('data', {}).items():
            if isinstance(content, dict):
                for key, value in content.items():
                    lines.append(f"{section},{key},{json.dumps(value)}")
        return '\n'.join(lines)

    def get_reports(self) -> List[ReportInfo]:
        return self._reports

    def get_report(self, report_id: str) -> Optional[ReportInfo]:
        for report in self._reports:
            if report.id == report_id:
                return report
        return None

    def delete_report(self, report_id: str) -> bool:
        report = self.get_report(report_id)
        if not report:
            return False
        file_path = self.data_dir / f"{report_id}.{report.format}"
        if file_path.exists():
            file_path.unlink()
        self._reports = [r for r in self._reports if r.id != report_id]
        return True

    def get_scheduled_reports(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": "sched_1",
                "name": "Daily Summary",
                "cron": "0 6 * * *",
                "sections": ["overview", "cpu", "memory", "disk", "network"],
                "format": "pdf",
                "enabled": True,
            },
            {
                "id": "sched_2",
                "name": "Weekly Security",
                "cron": "0 6 * * 1",
                "sections": ["security", "firewall", "ssh", "updates", "audit"],
                "format": "pdf",
                "enabled": True,
            },
            {
                "id": "sched_3",
                "name": "Monthly Full",
                "cron": "0 6 1 * *",
                "sections": ["overview", "cpu", "memory", "disk", "network", "battery", "processes", "security", "firewall", "ssh", "updates", "audit"],
                "format": "pdf",
                "enabled": False,
            },
        ]


reports_service = ReportsService()