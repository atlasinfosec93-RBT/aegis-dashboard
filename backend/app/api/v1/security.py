from fastapi import APIRouter, Depends, HTTPException
from typing import List

from app.services.security_monitor import security_monitor
from app.core.security import verify_api_key

router = APIRouter(prefix="/security", tags=["security"])


@router.get("/overview")
async def get_security_overview(api_key: bool = Depends(verify_api_key)):
    return {
        "success": True,
        "data": {
            "firewall": security_monitor.get_firewall_status().__dict__,
            "ssh": security_monitor.get_ssh_status().__dict__,
            "open_ports": [p.__dict__ for p in security_monitor.get_open_ports()],
            "updates": [u.__dict__ for u in security_monitor.get_security_updates()],
            "audit_score": security_monitor.get_audit_result().score,
            "alerts": [a.__dict__ for a in security_monitor.get_alerts()],
        }
    }


@router.get("/firewall")
async def get_firewall_status(api_key: bool = Depends(verify_api_key)):
    return {"success": True, "data": security_monitor.get_firewall_status().__dict__}


@router.get("/ssh")
async def get_ssh_status(api_key: bool = Depends(verify_api_key)):
    return {"success": True, "data": security_monitor.get_ssh_status().__dict__}


@router.get("/ports")
async def get_open_ports(api_key: bool = Depends(verify_api_key)):
    return {"success": True, "data": [p.__dict__ for p in security_monitor.get_open_ports()]}


@router.get("/updates")
async def get_security_updates(api_key: bool = Depends(verify_api_key)):
    return {"success": True, "data": [u.__dict__ for u in security_monitor.get_security_updates()]}


@router.get("/audit")
async def get_audit_result(api_key: bool = Depends(verify_api_key)):
    return {"success": True, "data": security_monitor.get_audit_result().__dict__}


@router.get("/alerts")
async def get_security_alerts(api_key: bool = Depends(verify_api_key)):
    return {"success": True, "data": [a.__dict__ for a in security_monitor.get_alerts()]}


@router.post("/alerts/{alert_id}/acknowledge")
async def acknowledge_alert(alert_id: str, api_key: bool = Depends(verify_api_key)):
    success = security_monitor.acknowledge_alert(alert_id)
    if not success:
        raise HTTPException(status_code=404, detail="Alert not found")
    return {"success": True}