from fastapi import APIRouter, Depends, HTTPException, status
from typing import Annotated
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from database import sessionlocal
from datetime import datetime
from .auth import get_current_user
from model import Task

router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"]
)


def get_db():
    db = sessionlocal()
    try:
        yield db
    finally:
        db.close()


db_dependency = Annotated[Session, Depends(get_db)]
user_dependency = Annotated[dict, Depends(get_current_user)]


class TaskRequest(BaseModel):
    project_id: int
    title: str = Field(min_length=3, max_length=100)
    description: str
    status: str
    priority: str
    assignee_id: int
    due_date: datetime


@router.get("/", status_code=status.HTTP_200_OK)
async def read_my_tasks(
    db: db_dependency,
    user: user_dependency
):
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication Failed"
        )

    return db.query(Task).filter(
        Task.assignee_id == user.get("user_id")
    ).all()


@router.get("/all", status_code=status.HTTP_200_OK)
async def read_all_tasks(
    db: db_dependency,
    user: user_dependency
):
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication Failed"
        )

    return db.query(Task).all()


@router.get("/{task_id}", status_code=status.HTTP_200_OK)
async def get_task(
    task_id: int,
    db: db_dependency,
    user: user_dependency
):
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication Failed"
        )

    task = db.query(Task).filter(Task.id == task_id).first()

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    return task


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_task(
    task: TaskRequest,
    db: db_dependency,
    user: user_dependency
):
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication Failed"
        )

    task_model = Task(
        project_id=task.project_id,
        title=task.title,
        description=task.description,
        status=task.status,
        priority=task.priority,
        assignee_id=task.assignee_id,
        reporter_id=user.get("user_id"),
        due_date=task.due_date
    )

    db.add(task_model)
    db.commit()
    db.refresh(task_model)

    return task_model


@router.put("/{task_id}", status_code=status.HTTP_200_OK)
async def update_task(
    task_id: int,
    task: TaskRequest,
    db: db_dependency,
    user: user_dependency
):
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication Failed"
        )

    task_model = db.query(Task).filter(Task.id == task_id).first()

    if task_model is None:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    task_model.project_id = task.project_id
    task_model.title = task.title
    task_model.description = task.description
    task_model.status = task.status
    task_model.priority = task.priority
    task_model.assignee_id = task.assignee_id
    task_model.due_date = task.due_date
    task_model.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(task_model)

    return task_model


@router.delete("/{task_id}", status_code=status.HTTP_200_OK)
async def delete_task(
    task_id: int,
    db: db_dependency,
    user: user_dependency
):
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication Failed"
        )

    task_model = db.query(Task).filter(Task.id == task_id).first()

    if task_model is None:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    db.delete(task_model)
    db.commit()

    return {"message": "Task deleted successfully"}
     