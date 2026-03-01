from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6)

class UserPublic(BaseModel):
    id: int
    username: str

    class Config:
        from_attributes = True
class RoomCreate(BaseModel):
    name: Optional[str] = None

class RoomOut(BaseModel):
    id: int
    code: str
    name: Optional[str]

    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: str | None=None

class MessageCreate(BaseModel):
    username: str = Field(..., min_length=1, max_length=50)
    text: str = Field(..., min_length=1)

class MessageOut(BaseModel):
    id: int
    room_id: int
    username: str
    text: str
    created_at: datetime

    class Config:
        from_attributes = True