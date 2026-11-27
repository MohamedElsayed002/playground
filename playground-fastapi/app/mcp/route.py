import json
from urllib.parse import urlsplit

from fastapi import APIRouter
from jose import JWTError
from mcp.server.transport_security import TransportSecuritySettings
from starlette.types import ASGIApp, Receive, Scope, Send

from app.core.config import settings
from app.core.security import decode_token
from app.mcp.tools.mcp_server import shop_mcp_server


class AccessTokenPathMCPApp:
    """Expose the remote MCP transport with its access token in the URL path."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        access_token = scope.get("path_params", {}).get("accessToken", "")
        try:
            payload = decode_token(access_token)
            if payload.get("type") != "access" or not payload.get("sub"):
                raise ValueError("An access token is required.")
        except (JWTError, KeyError, TypeError, ValueError):
            await self._unauthorized(send)
            return

        # The MCP tool context uses the same authenticated identity path as the
        # bearer-header transport. Do not retain or log the URL credential.
        headers = [
            (name, value)
            for name, value in scope.get("headers", [])
            if name.lower() != b"authorization"
        ]
        headers.append((b"authorization", f"Bearer {access_token}".encode("latin-1")))
        scope["headers"] = headers
        scope["state"] = {**scope.get("state", {}), "mcp_access_token_in_path": True}
        await self.app(scope, receive, send)

    @staticmethod
    async def _unauthorized(send: Send) -> None:
        body = json.dumps({"detail": "Invalid or expired access token."}).encode()
        await send(
            {
                "type": "http.response.start",
                "status": 401,
                "headers": [
                    (b"content-type", b"application/json"),
                    (b"content-length", str(len(body)).encode()),
                ],
            }
        )
        await send({"type": "http.response.body", "body": body})


mcp_server_url = urlsplit(settings.MCP_SERVER_URL)
mcp_server_origin = (
    f"{mcp_server_url.scheme}://{mcp_server_url.netloc}"
    if mcp_server_url.scheme and mcp_server_url.netloc
    else None
)
mcp_transport_security = TransportSecuritySettings(
    allowed_hosts=sorted(
        {
            host
            for host in (
                mcp_server_url.netloc,
                f"localhost:{settings.APP_PORT}",
                f"127.0.0.1:{settings.APP_PORT}",
            )
            if host
        }
    ),
    allowed_origins=sorted(
        {
            origin
            for origin in (
                mcp_server_origin,
                f"http://localhost:{settings.APP_PORT}",
                f"http://127.0.0.1:{settings.APP_PORT}",
            )
            if origin
        }
    ),
)
mcp_http_app = shop_mcp_server.streamable_http_app(
    streamable_http_path="/",
    transport_security=mcp_transport_security,
)
router = APIRouter()
router.mount(
    "/{accessToken}/mcp",
    AccessTokenPathMCPApp(mcp_http_app),
    name="remote-mcp",
)
