from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import asyncio

from app.core.config import settings
from app.core.exceptions import (
    AegisException,
    aegis_exception_handler,
    http_exception_handler,
    general_exception_handler,
)
from app.api.v1 import system, security, reports, websocket
from app.services.system_monitor import system_monitor


@asynccontextmanager
async def lifespan(app: FastAPI):
    async def record_metrics():
        while True:
            await asyncio.sleep(settings.METRICS_REFRESH_INTERVAL)
            system_monitor.record_history()

    metrics_task = asyncio.create_task(record_metrics())
    yield
    metrics_task.cancel()
    try:
        await metrics_task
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

app.add_exception_handler(AegisException, aegis_exception_handler)
app.add_exception_handler(Exception, general_exception_handler)

app.include_router(system.router, prefix="/api/v1")
app.include_router(security.router, prefix="/api/v1")
app.include_router(reports.router, prefix="/api/v1")
app.include_router(websocket.router, prefix="/api/v1")


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
    }


@app.get("/")
async def root():
    return {
        "name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "description": "AEGIS Cybersecurity Dashboard API",
        "docs": "/docs",
    }