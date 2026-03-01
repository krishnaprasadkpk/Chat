from sqlalchemy import Column, Integer, String, DateTime, func, ForeignKey, Text
from db import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    username = Column(String(50), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime(timezone=True), default=func.now())

class Room(Base):
    __tablename__ = "rooms"

    id=Column(Integer, primary_key=True)
    code = Column(String(16), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), default=func.now())

class Message(Base):
    __tablename__ = "messages"

    id=Column(Integer, primary_key=True)
    room_id=Column(Integer, ForeignKey("rooms.id"), index=True, nullable=False)
    user_id=Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    username=Column(String(50), nullable=False)
    text=Column(Text, nullable=False)
    created_at=Column(DateTime(timezone=True), default=func.now())