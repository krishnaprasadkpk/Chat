from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from jose import JWTError, jwt
import db
from db import get_session
import crud
import schemas
from datetime import datetime, timedelta, timezone
from typing import Optional

router=APIRouter()

SECRET_KEY="chat-app-secret-kichu"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

oauth2_scheme=OAuth2PasswordBearer(tokenUrl="auth/login")

def create_access_token(data: dict, expires_delta: timedelta | None=None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(
    token: str = Depends(oauth2_scheme),
    session: AsyncSession = Depends(get_session)
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate":"Bearer"}
    )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms = [ALGORITHM])
        username: str | None = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = await crud.get_user_by_username(session, username)
    if user is None:
        raise credentials_exception
    return user

def decode_token_username(token: str) -> Optional[str]:
    if not token:
        return None
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload.get("sub")
    except JWTError:
        return None

@router.post("/auth/register", response_model=schemas.UserPublic)
async def register(
    payload: schemas.UserCreate,
    session: AsyncSession = Depends(get_session)
):
    existing = await crud.get_user_by_username(session, payload.username)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already exists"
        )
    user = await crud.create_user(session, payload.username, payload.password)
    return user

@router.post("/auth/login", response_model=schemas.Token)
async def login(
    payload: schemas.LoginRequest,
    session: AsyncSession = Depends(get_session),
):
    user=await crud.verify_user(session, payload.username, payload.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate":"Bearer"}
        )
    access_token = create_access_token({"sub": user.username})
    return schemas.Token(access_token=access_token, token_type="bearer")

@router.get("/me", response_model=schemas.UserPublic)
async def read_me(current_user=Depends(get_current_user)):
    return current_user
