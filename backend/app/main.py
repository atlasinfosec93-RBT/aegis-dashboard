import asyncio
import json
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from datetime import datetime
from typing import Any

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1 import reports, security, system, websocket
from app.core.config import settings
from app.core.exceptions import (
    AegisException,
    aegis_exception_handler,
    general_exception_handler,
)
from app.core.rate_limiter import RateLimitMiddleware
from app.services.system_monitor import system_monitor


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    async def record_metrics() -> None:
        while True:
            await asyncio.sleep(settings.METRICS_REFRESH_INTERVAL)
            system_monitor.record_history()

    async def broadcast_metrics_task() -> None:
        while True:
            await asyncio.sleep(2)
            if not websocket.active_connections["metrics"]:
                continue

            data: dict[str, Any] = {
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
            for ws in websocket.active_connections["metrics"]:
                try:
                    await ws.send_text(message)
                except Exception:
                    disconnected.add(ws)

            for ws in disconnected:
                websocket.active_connections["metrics"].discard(ws)

    metrics_task = asyncio.create_task(record_metrics())
    broadcast_task = asyncio.create_task(broadcast_metrics_task())
    yield
    metrics_task.cancel()
    broadcast_task.cancel()
    try:
        await metrics_task
    except asyncio.CancelledError:
        pass
    try:
        await broadcast_task
    except asyncio.CancelledError:
        pass


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AEGIS Cybersecurity Dashboard API",
    lifespan=lifespan,
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(RateLimitMiddleware)

app.add_exception_handler(AegisException, aegis_exception_handler)
app.add_exception_handler(Exception, general_exception_handler)

app.include_router(system.router, prefix="/api/v1")
app.include_router(security.router, prefix="/api/v1")
app.include_router(reports.router, prefix="/api/v1")
app.include_router(websocket.router, prefix="/api/v1")


@app.get("/health")
async def health_check() -> dict[str, Any]:
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
    }


@app.get("/")
async def root() -> dict[str, Any]:
    return {
        "name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "description": "AEGIS Cybersecurity Dashboard API",
        "docs": "/docs",
    }
