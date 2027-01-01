import json
from datetime import datetime
from pathlib import Path
from typing import Any

from app.models.reports import ReportInfo, ScheduledReport
from app.services.security_monitor import security_monitor
from app.services.system_monitor import system_monitor

try:
    from weasyprint import CSS, HTML  # type: ignore[import-not-found]
    WEASYPRINT_AVAILABLE = True
except ImportError:
    WEASYPRINT_AVAILABLE = False


class ReportsService:
    def __init__(self) -> None:
        self.data_dir = Path("/var/lib/aegis/reports")
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self._reports: list[ReportInfo] = []
        self._load_reports()

    def _load_reports(self) -> None:
        for file in self.data_dir.glob("*.json"):
            try:
                with open(file) as f:
                    data = json.load(f)
                    if isinstance(data, dict) and 'id' in data:
                        # Ensure required fields exist for backward compatibility
                        if 'size' not in data:
                            data['size'] = file.stat().st_size
                        if 'format' not in data:
                            data['format'] = 'json'
                        if 'sections' not in data:
                            data['sections'] = []
                        if 'time_range' not in data:
                            data['time_range'] = 'unknown'
                        if 'status' not in data:
                            data['status'] = 'completed'
                        self._reports.append(ReportInfo(**data))
            except (json.JSONDecodeError, KeyError, TypeError):
                continue
        self._reports.sort(key=lambda r: r.created_at, reverse=True)

    def generate_report(self, time_range: str, sections: list[str], format: str) -> ReportInfo:
        report_id = f"report_{int(datetime.now().timestamp() * 1000)}"
        timestamp = datetime.now().isoformat() + 'Z'

        data: dict[str, Any] = {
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
            data['data']['system'] = system_monitor.get_overview().model_dump()

        if 'processes' in sections:
            data['data']['processes'] = [p.model_dump() for p in system_monitor.get_processes()]

        if 'security' in sections or 'firewall' in sections or 'ssh' in sections or 'updates' in sections or 'audit' in sections:
            data['data']['security'] = {
                'firewall': security_monitor.get_firewall_status().model_dump(),
                'ssh': security_monitor.get_ssh_status().model_dump(),
                'open_ports': [p.model_dump() for p in security_monitor.get_open_ports()],
                'updates': [u.model_dump() for u in security_monitor.get_security_updates()],
                'audit': security_monitor.get_audit_result().model_dump(),
                'alerts': [a.model_dump() for a in security_monitor.get_alerts()],
            }

        if format == 'json':
            content = json.dumps(data, indent=2, default=str)
            file_path = self.data_dir / f"{report_id}.{format}"
            with open(file_path, 'w') as f:
                f.write(content)
            size = file_path.stat().st_size
        elif format == 'csv':
            content = self._generate_csv(data)
            file_path = self.data_dir / f"{report_id}.{format}"
            with open(file_path, 'w') as f:
                f.write(content)
            size = file_path.stat().st_size
        elif format == 'pdf':
            if not WEASYPRINT_AVAILABLE:
                raise RuntimeError("PDF generation requires weasyprint. Please install it with: pip install weasyprint")
            pdf_content = self._generate_pdf(data)
            file_path = self.data_dir / f"{report_id}.pdf"
            with open(file_path, 'wb') as f:
                f.write(pdf_content)
            size = file_path.stat().st_size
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

    def _generate_csv(self, data: dict[str, Any]) -> str:
        lines: list[str] = []
        lines.append("section,key,value")
        for section, content in data.get('data', {}).items():
            if isinstance(content, dict):
                for key, value in content.items():
                    lines.append(f"{section},{key},{json.dumps(value)}")
        return '\n'.join(lines)

    def _generate_html(self, data: dict[str, Any]) -> str:
        """Generate HTML content for PDF rendering."""
        html_parts = [
            "<!DOCTYPE html>",
            "<html>",
            "<head>",
            "<meta charset='utf-8'>",
            "<style>",
            "body { font-family: 'DejaVu Sans', Arial, sans-serif; margin: 40px; color: #1a1a2e; }",
            "h1 { color: #0f172a; border-bottom: 2px solid #3b82f6; padding-bottom: 10px; }",
            "h2 { color: #1e293b; margin-top: 30px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; }",
            "h3 { color: #334155; margin-top: 20px; }",
            "table { width: 100%; border-collapse: collapse; margin: 15px 0; }",
            "th, td { border: 1px solid #e2e8f0; padding: 8px 12px; text-align: left; }",
            "th { background-color: #f1f5f9; font-weight: 600; }",
            "tr:nth-child(even) { background-color: #f8fafc; }",
            ".meta { color: #64748b; font-size: 14px; margin-bottom: 20px; }",
            ".meta span { margin-right: 20px; }",
            ".section { page-break-inside: avoid; }",
            ".alert-critical { background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 10px; margin: 10px 0; }",
            ".alert-warning { background-color: #fffbeb; border-left: 4px solid #f59e0b; padding: 10px; margin: 10px 0; }",
            ".alert-info { background-color: #eff6ff; border-left: 4px solid #3b82f6; padding: 10px; margin: 10px 0; }",
            "@page { margin: 2cm; }",
            "</style>",
            "</head>",
            "<body>",
        ]

        # Report header
        html_parts.append(f"<h1>{data.get('name', 'AEGIS Report')}</h1>")
        html_parts.append(f"""
            <div class="meta">
                <span><strong>Report ID:</strong> {data.get('id', 'N/A')}</span>
                <span><strong>Generated:</strong> {data.get('created_at', 'N/A')}</span>
                <span><strong>Time Range:</strong> {data.get('time_range', 'N/A')}</span>
                <span><strong>Sections:</strong> {', '.join(data.get('sections', []))}</span>
            </div>
        """)

        # Report data sections
        report_data = data.get('data', {})
        for section_name, section_data in report_data.items():
            html_parts.append('<div class="section">')
            html_parts.append(f"<h2>{section_name.replace('_', ' ').title()}</h2>")

            if isinstance(section_data, dict):
                if 'alerts' in section_data and isinstance(section_data['alerts'], list):
                    # Special handling for alerts
                    html_parts.append("<h3>Alerts</h3>")
                    for alert in section_data['alerts']:
                        severity = alert.get('severity', 'info')
                        html_parts.append(f"""
                            <div class="alert-{severity}">
                                <strong>{alert.get('title', 'Alert')}</strong> - {alert.get('message', '')}
                                <br><small>Source: {alert.get('source', 'N/A')} | Time: {alert.get('timestamp', 'N/A')}</small>
                            </div>
                        """)
                    # Remove alerts from section_data to avoid duplicate rendering
                    section_data = {k: v for k, v in section_data.items() if k != 'alerts'}

                # Render remaining data as tables
                for key, value in section_data.items():
                    html_parts.append(f"<h3>{key.replace('_', ' ').title()}</h3>")
                    if isinstance(value, list) and value and isinstance(value[0], dict):
                        # Table for list of objects
                        headers = list(value[0].keys())
                        html_parts.append("<table><thead><tr>")
                        for h in headers:
                            html_parts.append(f"<th>{h.replace('_', ' ').title()}</th>")
                        html_parts.append("</tr></thead><tbody>")
                        for item in value:
                            html_parts.append("<tr>")
                            for h in headers:
                                cell_value = item.get(h, '')
                                if isinstance(cell_value, (dict, list)):
                                    cell_value = json.dumps(cell_value)
                                html_parts.append(f"<td>{cell_value}</td>")
                            html_parts.append("</tr>")
                        html_parts.append("</tbody></table>")
                    elif isinstance(value, dict):
                        # Table for single object
                        html_parts.append("<table><tbody>")
                        for k, v in value.items():
                            if isinstance(v, (dict, list)):
                                v = json.dumps(v)
                            html_parts.append(f"<tr><th>{k.replace('_', ' ').title()}</th><td>{v}</td></tr>")
                        html_parts.append("</tbody></table>")
                    else:
                        html_parts.append(f"<p><strong>{key.replace('_', ' ').title()}:</strong> {value}</p>")

            html_parts.append("</div>")

        html_parts.append("</body></html>")
        return '\n'.join(html_parts)

    def _generate_pdf(self, data: dict[str, Any]) -> bytes:
        """Generate PDF from report data using weasyprint."""
        if not WEASYPRINT_AVAILABLE:
            raise RuntimeError("WeasyPrint is not available. PDF generation requires weasyprint and system dependencies.")

        html_content = self._generate_html(data)
        html = HTML(string=html_content)
        css = CSS(string="""
            @page { margin: 2cm; }
            body { font-family: 'DejaVu Sans', Arial, sans-serif; }
        """)
        return html.write_pdf(stylesheets=[css])  # type: ignore[no-any-return]

    def get_reports(self) -> list[ReportInfo]:
        return self._reports

    def get_report(self, report_id: str) -> ReportInfo | None:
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

    def get_scheduled_reports(self) -> list[ScheduledReport]:
        return [
            ScheduledReport(
                id="sched_1",
                name="Daily Summary",
                cron="0 6 * * *",
                sections=["overview", "cpu", "memory", "disk", "network"],
                format="pdf",
                enabled=True,
            ),
            ScheduledReport(
                id="sched_2",
                name="Weekly Security",
                cron="0 6 * * 1",
                sections=["security", "firewall", "ssh", "updates", "audit"],
                format="pdf",
                enabled=True,
            ),
            ScheduledReport(
                id="sched_3",
                name="Monthly Full",
                cron="0 6 1 * *",
                sections=["overview", "cpu", "memory", "disk", "network", "battery", "processes", "security", "firewall", "ssh", "updates", "audit"],
                format="pdf",
                enabled=False,
            ),
        ]


reports_service = ReportsService()
