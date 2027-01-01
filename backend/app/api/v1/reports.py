from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse

from app.core.security import verify_api_key
from app.models.reports import ReportRequest
from app.services.reports import reports_service

router = APIRouter(prefix="/reports", tags=["reports"])


@router.post("/generate")
async def generate_report(request: ReportRequest, api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    report = reports_service.generate_report(request.time_range, request.sections, request.format)
    return {"success": True, "data": report.model_dump()}


@router.get("/history")
async def get_reports(api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    return {"success": True, "data": [r.model_dump() for r in reports_service.get_reports()]}


@router.get("/download/{report_id}")
async def download_report(report_id: str, api_key: bool = Depends(verify_api_key)) -> FileResponse:
    report = reports_service.get_report(report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    file_path = f"/var/lib/aegis/reports/{report_id}.{report.format}"
    if not file_path:
        raise HTTPException(status_code=404, detail="Report file not found")

    return FileResponse(
        path=file_path,
        filename=f"{report.name}.{report.format}",
        media_type="application/octet-stream"
    )


@router.delete("/{report_id}")
async def delete_report(report_id: str, api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    success = reports_service.delete_report(report_id)
    if not success:
        raise HTTPException(status_code=404, detail="Report not found")
    return {"success": True}


@router.get("/scheduled")
async def get_scheduled_reports(api_key: bool = Depends(verify_api_key)) -> dict[str, Any]:
    return {"success": True, "data": [r.model_dump() for r in reports_service.get_scheduled_reports()]}
