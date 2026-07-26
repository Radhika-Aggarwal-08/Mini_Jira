from enum import Enum
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import sessionlocal
from model import Project, ProjectMember, User
from .auth import get_current_user

router = APIRouter(
    prefix="/project-members",
    tags=["Project Members"]
)


def get_db():
    db = sessionlocal()
    try:
        yield db
    finally:
        db.close()


db_dependency = Annotated[Session, Depends(get_db)]
user_dependency = Annotated[dict, Depends(get_current_user)]


class MemberRole(str, Enum):
    admin = "admin"
    member = "member"


class MemberRequest(BaseModel):
    project_id: int
    user_id: int
    role: MemberRole = MemberRole.member


class UpdateRoleRequest(BaseModel):
    role: MemberRole


@router.post("/", status_code=status.HTTP_201_CREATED)
async def add_member(
    member: MemberRequest,
    db: db_dependency,
    user: user_dependency
):
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication Failed"
        )

    project = db.query(Project).filter(
        Project.id == member.project_id
    ).first()

    if project is None:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if project.owner_id != user.get("user_id"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the project owner can add members"
        )

    if member.user_id == project.owner_id:
        raise HTTPException(
            status_code=400,
            detail="Owner is already part of the project"
        )

    existing_user = db.query(User).filter(
        User.id == member.user_id
    ).first()

    if existing_user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    existing_member = db.query(ProjectMember).filter(
        ProjectMember.project_id == member.project_id,
        ProjectMember.user_id == member.user_id
    ).first()

    if existing_member:
        raise HTTPException(
            status_code=400,
            detail="User is already a member"
        )

    project_member = ProjectMember(
        project_id=member.project_id,
        user_id=member.user_id,
        role=member.role.value
    )

    db.add(project_member)
    db.commit()
    db.refresh(project_member)

    return project_member


@router.get("/{project_id}", status_code=status.HTTP_200_OK)
async def get_project_members(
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
            status_code=404,
            detail="Project not found"
        )

    membership = db.query(ProjectMember).filter(
        ProjectMember.project_id == project_id,
        ProjectMember.user_id == user.get("user_id")
    ).first()

    if (
        project.owner_id != user.get("user_id")
        and membership is None
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )

    return db.query(ProjectMember).filter(
        ProjectMember.project_id == project_id
    ).all()


@router.put("/{project_id}/{user_id}", status_code=status.HTTP_200_OK)
async def update_member_role(
    project_id: int,
    user_id: int,
    request: UpdateRoleRequest,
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
            status_code=404,
            detail="Project not found"
        )

    if project.owner_id != user.get("user_id"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only owner can update roles"
        )

    member = db.query(ProjectMember).filter(
        ProjectMember.project_id == project_id,
        ProjectMember.user_id == user_id
    ).first()

    if member is None:
        raise HTTPException(
            status_code=404,
            detail="Member not found"
        )

    member.role = request.role.value

    db.commit()
    db.refresh(member)

    return member


@router.delete("/{project_id}/{user_id}", status_code=status.HTTP_200_OK)
async def remove_member(
    project_id: int,
    user_id: int,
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
            status_code=404,
            detail="Project not found"
        )

    if project.owner_id != user.get("user_id"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only owner can remove members"
        )

    if user_id == project.owner_id:
        raise HTTPException(
            status_code=400,
            detail="Project owner cannot be removed"
        )

    member = db.query(ProjectMember).filter(
        ProjectMember.project_id == project_id,
        ProjectMember.user_id == user_id
    ).first()

    if member is None:
        raise HTTPException(
            status_code=404,
            detail="Member not found"
        )

    db.delete(member)
    db.commit()

    return {
        "message": "Member removed successfully"
    }