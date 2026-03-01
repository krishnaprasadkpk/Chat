from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
# from services.rooms import rooms
from db import get_session
import crud
from crud import create_room, get_room_by_code
import schemas

router = APIRouter()

@router.post("/rooms")
async def create_room(payload: schemas.RoomCreate, session: AsyncSession = Depends(get_session)):
    room = await crud.create_room(session, payload.name)
    return room

@router.get("/rooms/{room_id}/exists")
async def room_exists(room_id: str, session: AsyncSession = Depends(get_session)):
    room = await crud.get_room_by_code(session, room_id.upper())
    return {"exists": bool(room)}