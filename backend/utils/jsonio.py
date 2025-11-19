import json
from fastapi import WebSocket

async def send_json_safe(ws: WebSocket, data:dict):
    """Send JSON-serializable data to a websocket, ignoring failures."""
    try:
        await ws.send_text(json.dumps(data))
    except Exception:
        pass