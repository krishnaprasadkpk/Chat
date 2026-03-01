from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware
from api.ws import router as ws_router
from api.routers import router as routers
from db import engine, Base
import models
from api.auth import router as auth_router



app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # change to your frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


app.include_router(ws_router)
app.include_router(routers)
app.include_router(auth_router)