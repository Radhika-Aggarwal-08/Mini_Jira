from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from database import engine
from routers import auth,user,task,project,project_members
import model

app=FastAPI()
model.Base.metadata.create_all(bind=engine)

# Allow the Vite dev server (and a same-machine build preview) to call this API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(user.router)
app.include_router(task.router)
app.include_router(project.router)
app.include_router(project_members.router)

