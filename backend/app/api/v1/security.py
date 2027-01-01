from typing import Any

from fastapi import APIRouter, Depends, HTTPException

from app.core.security import verify_api_key
from app.services.security_monitor import security_monitor

router = APIRouter(prefix="/security", tags=["security"])


@router.get("/overview")
async def get_security_overview(api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    return {
        "success": True,
        "data": {
            "firewall": security_monitor.get_firewall_status().model_dump(),
            "ssh": security_monitor.get_ssh_status().model_dump(),
            "open_ports": [p.model_dump() for p in security_monitor.get_open_ports()],
            "updates": [u.model_dump() for u in security_monitor.get_security_updates()],
            "audit_score": security_monitor.get_audit_result().score,
            "alerts": [a.model_dump() for a in security_monitor.get_alerts()],
        }
    }


@router.get("/firewall")
async def get_firewall_status(api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    return {"success": True, "data": security_monitor.get_firewall_status().model_dump()}


@router.get("/ssh")
async def get_ssh_status(api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    return {"success": True, "data": security_monitor.get_ssh_status().model_dump()}


@router.get("/ports")
async def get_open_ports(api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    return {"success": True, "data": [p.model_dump() for p in security_monitor.get_open_ports()]}


@router.get("/updates")
async def get_security_updates(api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    return {"success": True, "data": [u.model_dump() for u in security_monitor.get_security_updates()]}


@router.get("/audit")
async def get_audit_result(api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    return {"success": True, "data": security_monitor.get_audit_result().model_dump()}


@router.get("/alerts")
async def get_security_alerts(api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    return {"success": True, "data": [a.model_dump() for a in security_monitor.get_alerts()]}


@router.post("/alerts/{alert_id}/acknowledge")
async def acknowledge_alert(alert_id: str, api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    success = security_monitor.acknowledge_alert(alert_id)
    if not success:
        raise HTTPException(status_code=404, detail="Alert not found")
    return {"success": True}
