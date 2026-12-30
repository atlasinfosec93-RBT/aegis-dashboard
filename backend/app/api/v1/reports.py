from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional

from app.services.reports import reports_service, ReportInfo
from app.core.security import verify_api_key

router = APIRouter(prefix="/reports", tags=["reports"])


class ReportRequest(BaseModel):
    time_range: str
    sections: List[str]
    format: str = "json"


class ReportResponse(BaseModel):
    success: bool
    data: ReportInfo


@router.post("/generate", response_model=ReportResponse)
async def generate_report(request: ReportRequest, api_key: bool = Depends(verify_api_key)):
    report = reports_service.generate_report(request.time_range, request.sections, request.format)
    return {"success": True, "data": report}


@router.get("/history")
async def get_reports(api_key: bool = Depends(verify_api_key)):
    return {"success": True, "data": [r.__dict__ for r in reports_service.get_reports()]}


@router.get("/download/{report_id}")
async def download_report(report_id: str, api_key: bool = Depends(verify_api_key)):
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
async def delete_report(report_id: str, api_key: bool = Depends(verify_api_key)):
    success = reports_service.delete_report(report_id)
    if not success:
        raise HTTPException(status_code=404, detail="Report not found")
    return {"success": True}


@router.get("/scheduled")
async def get_scheduled_reports(api_key: bool = Depends(verify_api_key)):
    return {"success": True, "data": reports_service.get_scheduled_reports()}