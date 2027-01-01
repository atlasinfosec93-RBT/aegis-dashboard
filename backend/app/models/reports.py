from typing import Any

from pydantic import BaseModel, ConfigDict


class ReportInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    created_at: str
    size: int
    format: str
    sections: list[str]
    time_range: str
    status: str


class ReportRequest(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    time_range: str
    sections: list[str]
    format: str = "json"


class ScheduledReport(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    cron: str
    sections: list[str]
    format: str
    enabled: bool


class ReportData(BaseModel):
    model_config = ConfigDict(from_attributes=True, extra='allow')

    id: str
    name: str
    created_at: str
    time_range: str
    sections: list[str]
    format: str
    status: str
    data: dict[str, Any]
