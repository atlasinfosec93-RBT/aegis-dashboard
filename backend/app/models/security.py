from typing import Any

from pydantic import BaseModel, ConfigDict


class FirewallRule(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    action: str
    direction: str
    protocol: str
    port: str | None = None
    source: str | None = None
    destination: str | None = None
    interface: str | None = None
    comment: str | None = None
    enabled: bool = True


class FirewallStatus(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    active: bool
    backend: str
    default_policy: str
    rules: list[FirewallRule]
    logging: bool


class SshConfig(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    port: int
    permit_root_login: bool
    password_authentication: bool
    pubkey_authentication: bool
    permit_empty_passwords: bool
    max_auth_tries: int
    client_alive_interval: int
    client_alive_count_max: int
    allow_users: list[str] | None = None
    deny_users: list[str] | None = None
    allow_groups: list[str] | None = None
    deny_groups: list[str] | None = None


class FailedLogin(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ip: str
    user: str
    timestamp: str
    count: int


class SshSession(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    pid: int
    user: str
    ip: str
    started: str
    idle: str
    command: str | None = None


class SshStatus(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    running: bool
    config: SshConfig
    failed_logins: list[FailedLogin]
    active_sessions: list[SshSession]


class OpenPort(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    port: int
    protocol: str
    process: str
    pid: int
    user: str
    command: str
    state: str
    interface: str


class SecurityUpdate(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    package: str
    current_version: str
    new_version: str
    severity: str
    type: str
    description: str
    cve: list[str]
    reboot_required: bool


class SecurityAlert(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    description: str
    severity: str
    source: str
    timestamp: str
    acknowledged: bool
    metadata: dict[str, Any] | None = None


class AuditCheck(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    description: str
    status: str
    severity: str
    remediation: str | None = None


class AuditCategory(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str
    score: int
    max_score: int
    checks: list[AuditCheck]


class AuditResult(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    score: int
    max_score: int
    passed: int
    failed: int
    warnings: int
    categories: list[AuditCategory]
    timestamp: str


class SecurityOverview(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    firewall: FirewallStatus
    ssh: SshStatus
    open_ports: list[OpenPort]
    updates: list[SecurityUpdate]
    audit_score: int
    alerts: list[SecurityAlert]
