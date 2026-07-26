from database import Base
from sqlalchemy import Column, Integer, String, Boolean,ForeignKey,DateTime, Text, Date
from sqlalchemy.sql import func

class User(Base):
    __tablename__="users"
    id=Column(Integer,index=True,primary_key=True)
    email=Column(String,unique=True, nullable=False)
    user_name=Column(String,unique=True,nullable=False)
    full_name=Column(String)
    hashed_password=Column(String,nullable=False)
    is_active=Column(Boolean,default=True)
    role=Column(String)
    phone_number=Column(String,nullable=False)

class Project(Base):
    __tablename__="projects"
    id=Column(Integer,primary_key=True)
    name=Column(String)
    description=Column(Text)
    owner_id=Column(Integer, ForeignKey('users.id'),nullable=False)
    created_at=Column(DateTime(timezone=True),server_default=func.now())
    updated_at=Column(DateTime(timezone=True),server_default=func.now(),onupdate=func.now())

class ProjectMember(Base):
    __tablename__="project_members"
    id=Column(Integer,primary_key=True)
    user_id=Column(Integer, ForeignKey('users.id'),nullable=False)
    project_id=Column(Integer, ForeignKey('projects.id'),nullable=False)
    role=Column(String,default='member')
    joined_at=Column(DateTime(timezone=True),server_default=func.now())

class Task(Base):
    __tablename__="tasks"
    id=Column(Integer,primary_key=True)
    project_id=Column(Integer, ForeignKey('projects.id'),nullable=False)
    title=Column(String,nullable=False)
    description=Column(Text)
    status=Column(String,nullable=False, default='pending')
    priority=Column(String,nullable=False, default='medium')
    assignee_id=Column(Integer, ForeignKey('users.id'),nullable=False)
    reporter_id=Column(Integer, ForeignKey('users.id'),nullable=False)
    due_date=Column(Date)
    created_at=Column(DateTime(timezone=True),server_default=func.now())
    updated_at=Column(DateTime(timezone=True),server_default=func.now(),onupdate=func.now())




