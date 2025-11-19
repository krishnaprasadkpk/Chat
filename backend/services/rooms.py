from typing import Dict, Set, AsyncIterator
from fastapi import WebSocket

rooms: Dict[str, Set[WebSocket]] = {}
room_members: Dict[str, Set[str]] = {}
history: Dict[str, list] = {}
MAX_HISTORY = 20

def ensure_room(room_id: str) -> None:
    if room_id not in rooms:
        rooms[room_id] = set()
    if room_id not in history:
        history[room_id] = []
    if room_id not in room_members:
        room_members[room_id] = set()

def register_ws(room_id: str, ws: WebSocket, username: str) -> None:
    ensure_room(room_id)
    rooms[room_id].add(ws)
    room_members[room_id].add(username)

def unregister_ws(room_id: str, ws: WebSocket, username: str) -> None:
    if room_id in rooms:
        rooms[room_id].discard(ws)
        # if not rooms[room_id]:
        #     rooms.pop(room_id, None)
            # history.pop(room_id, None)
    if room_id in room_members:
        room_members[room_id].discard(username)
    if room_id in rooms and len(rooms[room_id]) == 0:
        rooms.pop(room_id, None)
        history.pop(room_id, None)
        room_members.pop(room_id, None)

def get_users_in_room(room_id: str) -> list:
    return list(room_members.get(room_id, []))

async def _safe_copy(room_id: str) -> Set[WebSocket]:
    # return a snapshot to avoid "set changed during iteration"
    return set(rooms.get(room_id, set()))

async def iter_room(room_id: str, skip: Set[WebSocket] | None = None) -> AsyncIterator[WebSocket]:
    skip = skip or set()
    for ws in await _safe_copy(room_id):
        if ws in skip:
            continue
        yield ws