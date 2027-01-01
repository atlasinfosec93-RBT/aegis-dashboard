import asyncio
import json
from datetime import datetime
from typing import Any

from fastapi import APIRouter, Query, WebSocket, WebSocketDisconnect

from app.core.security import verify_ws_token

router = APIRouter(prefix="/ws", tags=["websocket"])

active_connections: dict[str, set[WebSocket]] = {
    "metrics": set(),
    "alerts": set(),
}


@router.websocket("/metrics")
async def websocket_metrics(
    websocket: WebSocket,
    token: str = Query(None)
) -> None:
    if not verify_ws_token(token):
        await websocket.close(code=4001, reason="Invalid token")
        return

    await websocket.accept()
    active_connections["metrics"].add(websocket)

    try:
        while True:
            # Use receive_text with timeout for heartbeat
            try:
                await asyncio.wait_for(websocket.receive_text(), timeout=30.0)
            except TimeoutError:
                # Send ping to check connection health
                try:
                    await websocket.send_text(json.dumps({"type": "ping"}))
                except Exception:
                    break
    except WebSocketDisconnect:
        pass
    finally:
        active_connections["metrics"].discard(websocket)


@router.websocket("/alerts")
async def websocket_alerts(
    websocket: WebSocket,
    token: str = Query(None)
) -> None:
    if not verify_ws_token(token):
        await websocket.close(code=4001, reason="Invalid token")
        return

    await websocket.accept()
    active_connections["alerts"].add(websocket)

    try:
        while True:
            try:
                await asyncio.wait_for(websocket.receive_text(), timeout=30.0)
            except TimeoutError:
                try:
                    await websocket.send_text(json.dumps({"type": "ping"}))
                except Exception:
                    break
    except WebSocketDisconnect:
        pass
    finally:
        active_connections["alerts"].discard(websocket)


async def broadcast_alert(alert: dict[str, Any]) -> None:
    if not active_connections["alerts"]:
        return

    data: dict[str, Any] = {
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


def get_active_connections_count() -> dict[str, int]:
    return {k: len(v) for k, v in active_connections.items()}
