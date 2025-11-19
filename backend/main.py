from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware
from api.ws import router as ws_router
from api.routers import router as routers



app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # change to your frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ws_router)
app.include_router(routers)



