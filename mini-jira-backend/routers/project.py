from fastapi import APIRouter, Depends, HTTPException, status
from typing import Annotated
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from database import sessionlocal
from .auth import get_current_user
from model import Project

router = APIRouter(
    prefix="/projects",
    tags=["Projects"]
)


def get_db():
    db = sessionlocal()
    try:
        yield db
    finally:
        db.close()


db_dependency = Annotated[Session, Depends(get_db)]
user_dependency = Annotated[dict, Depends(get_current_user)]


class ProjectRequest(BaseModel):
    name: str = Field(min_length=3, max_length=100)
    description: str


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_project(
    db: db_dependency,
    user: user_dependency,
    project: ProjectRequest
):
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication Failed"
        )

    project_model = Project(
        name=project.name,
        description=project.description,
        owner_id=user.get("user_id")
    )

    db.add(project_model)
    db.commit()
    db.refresh(project_model)

    return project_model


@router.get("/", status_code=status.HTTP_200_OK)
async def get_my_projects(
    db: db_dependency,
    user: user_dependency
):
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication Failed"
        )

    return db.query(Project).filter(
        Project.owner_id == user.get("user_id")
    ).all()


@router.get("/{project_id}", status_code=status.HTTP_200_OK)
async def get_project(
    project_id: int,
    db: db_dependency,
    user: user_dependency
):
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication Failed"
        )

    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )

    return project


@router.put("/{project_id}", status_code=status.HTTP_200_OK)
async def update_project(
    project_id: int,
    project: ProjectRequest,
    db: db_dependency,
    user: user_dependency
):
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication Failed"
        )

    project_model = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if project_model is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )

    if project_model.owner_id != user.get("user_id"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )

    project_model.name = project.name
    project_model.description = project.description

    db.commit()
    db.refresh(project_model)

    return project_model


@router.delete("/{project_id}", status_code=status.HTTP_200_OK)
async def delete_project(
    project_id: int,
    db: db_dependency,
    user: user_dependency
):
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication Failed"
        )

    project_model = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if project_model is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )

    if project_model.owner_id != user.get("user_id"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )

    db.delete(project_model)
    db.commit()

    return {"message": "Project deleted successfully"}