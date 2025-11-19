from fastapi import APIRouter
from services.rooms import rooms

router = APIRouter()

@router.get("/rooms/{room_id}/exists")
async def room_exists(room_id: str):
    room_id = room_id.upper()
    return {"exists": room_id in rooms}