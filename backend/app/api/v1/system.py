from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.security import verify_api_key
from app.services.system_monitor import system_monitor

router = APIRouter(prefix="/system", tags=["system"])


@router.get("/overview")
async def get_system_overview(api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    data = system_monitor.get_overview()
    return {"success": True, "data": data.model_dump(), "timestamp": data.timestamp}


@router.get("/cpu")
async def get_cpu_info(api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    cpu = system_monitor.get_cpu_info()
    return {"success": True, "data": cpu.model_dump()}


@router.get("/memory")
async def get_memory_info(api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    mem = system_monitor.get_memory_info()
    return {"success": True, "data": mem.model_dump()}


@router.get("/disk")
async def get_disk_info(api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    disks = system_monitor.get_disk_info()
    return {"success": True, "data": [d.model_dump() for d in disks]}


@router.get("/network")
async def get_network_info(api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    net = system_monitor.get_network_info()
    return {"success": True, "data": net.model_dump()}


@router.get("/battery")
async def get_battery_info(api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    battery = system_monitor.get_battery_info()
    return {"success": True, "data": battery.model_dump() if battery else None}


@router.get("/processes")
async def get_processes(
    limit: int = Query(100, ge=1, le=500),
    sort_by: str = Query("cpu_percent", pattern="^(cpu_percent|memory_percent|pid|name)$"),
    order: str = Query("desc", pattern="^(asc|desc)$"),
    api_key: bool = Depends(verify_api_key)
) -> dict[str, Any]:
    processes = system_monitor.get_processes()
    reverse = order == "desc"
    processes.sort(key=lambda p: getattr(p, sort_by), reverse=reverse)
    return {"success": True, "data": [p.model_dump() for p in processes[:limit]]}


@router.get("/cpu/history")
async def get_cpu_history(
    range: str = Query("1h", pattern="^(1h|6h|24h|7d)$"),
    api_key: bool = Depends(verify_api_key)
) -> dict[str, Any]:
    points_map = {"1h": 60, "6h": 72, "24h": 144, "7d": 168}
    points = points_map.get(range, 60)
    history = system_monitor.get_cpu_history(points)
    return {"success": True, "data": history}


@router.get("/memory/history")
async def get_memory_history(
    range: str = Query("1h", pattern="^(1h|6h|24h|7d)$"),
    api_key: bool = Depends(verify_api_key)
) -> dict[str, Any]:
    points_map = {"1h": 60, "6h": 72, "24h": 144, "7d": 168}
    points = points_map.get(range, 60)
    history = system_monitor.get_memory_history(points)
    return {"success": True, "data": history}


@router.get("/network/history")
async def get_network_history(
    range: str = Query("1h", pattern="^(1h|6h|24h|7d)$"),
    api_key: bool = Depends(verify_api_key)
) -> dict[str, Any]:
    points_map = {"1h": 60, "6h": 72, "24h": 144, "7d": 168}
    points = points_map.get(range, 60)
    history = system_monitor.get_network_history(points)
    return {"success": True, "data": history}


@router.post("/processes/{pid}/kill")
async def kill_process(pid: int, api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    if pid == 1:
        raise HTTPException(status_code=400, detail="Cannot kill init process")
    try:
        import psutil
        proc = psutil.Process(pid)
        proc.terminate()
        proc.wait(timeout=5)
        return {"success": True, "message": f"Process {pid} terminated"}
    except psutil.NoSuchProcess:
        raise HTTPException(status_code=404, detail="Process not found") from None
    except psutil.AccessDenied:
        raise HTTPException(status_code=403, detail="Permission denied") from None
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) from None
