from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from passlib.context import CryptContext

from models import User, Room, Message

pwd_ctx = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")

async def create_user(session: AsyncSession, username: str, password: str):
    hashed = pwd_ctx.hash(password)
    user = User(username=username, password_hash=hashed)
    session.add(user)
    await session.commit()
    return user

async def get_user_by_username(session: AsyncSession, username: str):
    q=select(User).where(User.username == username)
    result = await session.execute(q)
    return result.scalar_one_or_none()

async def verify_user(session: AsyncSession, username: str, password: str):
    user = await get_user_by_username(session, username)
    if not user:
        return None
    if pwd_ctx.verify(password, user.password_hash):
        return user
    return None

# ---------- Room helpers ----------

import secrets

def make_room_code() -> str:
    return secrets.token_urlsafe(6).upper()[:6]

async def create_room(session: AsyncSession, name: str | None = None):
    code = make_room_code()
    room = Room(code=code, name=name)
    session.add(room)
    await session.commit()
    await session.refresh(room)
    return room

async def get_room_by_code(session: AsyncSession, code: str):
    stmt = select(Room).where(Room.code == code)
    res = await session.execute(stmt)
    return res.scalars().first()

async def create_message(session: AsyncSession, room_code: str, user_id: int | None, username: str, text: str):
    q=select(Room).where(Room.code == room_code)
    result = await session.execute(q)
    room = result.scalar_one_or_none()
    if not room:
        return None
    msg = Message(room_id=room.id, user_id=user_id, username=username, text=text)
    session.add(msg)
    await session.commit()
    await session.refresh(msg)
    return msg

async def get_messages_by_room_code(session: AsyncSession, room_code: str, limit: int = 50):
    """Get recent messages for a room by its code."""
    q = select(Room).where(Room.code == room_code)
    result = await session.execute(q)
    room = result.scalar_one_or_none()
    if not room:
        return []
    stmt = select(Message).where(Message.room_id == room.id).order_by(Message.created_at.asc()).limit(limit)
    result = await session.execute(stmt)
    return result.scalars().all()