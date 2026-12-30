from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query, Depends
from typing import Dict, Set
import asyncio
import json
from datetime import datetime

from app.services.system_monitor import system_monitor
from app.services.security_monitor import security_monitor
from app.core.security import verify_ws_token

router = APIRouter(prefix="/ws", tags=["websocket"])

active_connections: Dict[str, Set[WebSocket]] = {
    "metrics": set(),
    "alerts": set(),
}


async def broadcast_metrics():
    while True:
        await asyncio.sleep(2)
        if not active_connections["metrics"]:
            continue

        data = {
            "type": "system:metrics",
            "payload": {
                "cpu": system_monitor.get_cpu_info().usage,
                "memory": system_monitor.get_memory_info().usage_percent,
                "disk": system_monitor.get_disk_info()[0].usage_percent if system_monitor.get_disk_info() else 0,
                "network": {
                    "upload": system_monitor.get_network_info().bytes_sent,
                    "download": system_monitor.get_network_info().bytes_recv,
                },
            },
            "timestamp": datetime.now().isoformat() + "Z",
        }

        message = json.dumps(data)
        disconnected = set()
        for ws in active_connections["metrics"]:
            try:
                await ws.send_text(message)
            except Exception:
                disconnected.add(ws)

        for ws in disconnected:
            active_connections["metrics"].discard(ws)


@router.websocket("/metrics")
async def websocket_metrics(
    websocket: WebSocket,
    token: str = Query(None)
):
    if not verify_ws_token(token):
        await websocket.close(code=4001, reason="Invalid token")
        return

    await websocket.accept()
    active_connections["metrics"].add(websocket)

    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        pass
    finally:
        active_connections["metrics"].discard(websocket)


@router.websocket("/alerts")
async def websocket_alerts(
    websocket: WebSocket,
    token: str = Query(None)
):
    if not verify_ws_token(token):
        await websocket.close(code=4001, reason="Invalid token")
        return

    await websocket.accept()
    active_connections["alerts"].add(websocket)

    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        pass
    finally:
        active_connections["alerts"].discard(websocket)


async def broadcast_alert(alert: dict):
    if not active_connections["alerts"]:
        return

    data = {
        "type": "security:alert",
        "payload": {"alert": alert},
        "timestamp": datetime.now().isoformat() + "Z",
    }
    message = json.dumps(data)

    disconnected = set()
    for ws in active_connections["alerts"]:
        try:
            await ws.send_text(message)
        except Exception:
            disconnected.add(ws)

    for ws in disconnected:
        active_connections["alerts"].discard(ws)


def get_active_connections_count() -> Dict[str, int]:
    return {k: len(v) for k, v in active_connections.items()}