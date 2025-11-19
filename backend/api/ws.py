from datetime import UTC, datetime
from typing import Dict
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from utils.jsonio import send_json_safe

from services.rooms import rooms, register_ws, unregister_ws, get_users_in_room, iter_room, ensure_room, history, MAX_HISTORY
import secrets


import json
router = APIRouter()


def new_id() -> str:
    return secrets.token_urlsafe(8)


@router.websocket("/ws/chat/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str, username: str = "Anonymous"):
    """
    Connect to a room:
      ws://HOST/ws/chat/<ROOM_ID>?username=kp

    Messages are expected to be JSON strings with at least {"type": "message", "text": "..."}
    """
    room_id = room_id.upper()
    await websocket.accept()
    #register websocket in room set
    ensure_room(room_id)
    register_ws(room_id, websocket, username)

    current_users = get_users_in_room(room_id)
    await send_json_safe(websocket,{
        "type": "members",
        "users": current_users
    })

    for msg in history.get(room_id, []):
        await send_json_safe(websocket, msg)
    # notify others in the room that a user joined
    join_payload = {"type": "system", "event":"joined", "username": username, "ts": datetime.now(UTC).isoformat()}
    # broadcast join to everyone in room except the joiner
    async for ws in iter_room(room_id, skip={websocket}):
        await send_json_safe(ws, join_payload)
    # connected_clients.append(websocket)

    current_users = get_users_in_room(room_id)
    async for ws in iter_room(room_id):
        await send_json_safe(ws, {"type": "members", "users": current_users})
    
    try:
        while True:
            text = await websocket.receive_text()
            #try parse JSON; allow plain text fallback
            try:
                obj=json.loads(text)
            except Exception:
                obj={"type": "message", "text": text}
            #handle message type
            if obj["type"] == "message":
                server_id = new_id()
                payload={
                    "type": "message",
                    "id": server_id,
                    "username": username,
                    "text": obj.get("text"),
                    "ts": datetime.now(UTC).isoformat()
                }

                history.setdefault(room_id, [])
                history[room_id].append(payload)

                history[room_id] = history[room_id][-MAX_HISTORY:]
                #broadcast ro all sockets in the room
                async for ws in iter_room(room_id):
                    await send_json_safe(ws, payload)

                client_id = obj.get("id")
                ack={"type": "ack", "id": server_id, "client_id": client_id}
                await send_json_safe(websocket, ack)
            elif obj["type"] == "typing":
                is_typing = bool(obj.get("typing",True))
                typing_payload = {
                    "type": "typing",
                    "username": username,
                    "typing": is_typing,
                    "ts": datetime.now(UTC).isoformat()
                }
                async for ws in iter_room(room_id, skip={websocket}):
                    await send_json_safe(ws, typing_payload)
            else:
                pass
            # for client in connected_clients:
            #     await client.send_text(data)
    except WebSocketDisconnect:
        #remove websocket from room
        unregister_ws(room_id, websocket, username)
        leave_payload = {"type": "system", "event":"left", "username": username, "ts": datetime.now(UTC).isoformat()}
        async for ws in iter_room(room_id):
            await send_json_safe(ws, leave_payload)
        # connected_clients.remove(websocket)

        current_users = get_users_in_room(room_id)
        async for ws in iter_room(room_id):
            await send_json_safe(ws, {"type": "members", "users": current_users})

        #cleanup empty room
        # if len(rooms.get(room_id,set()))==0:
        #     rooms.pop(room_id,None)
