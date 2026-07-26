from fastapi import APIRouter, Depends,HTTPException,status,Path
from typing import Annotated
from pydantic import BaseModel,Field
from sqlalchemy.orm import Session
from database import sessionlocal
from .auth import get_current_user
from model import User
from passlib.context import CryptContext
router=APIRouter(
    prefix="/User",
    tags=["user"]
)

def get_db():
    db=sessionlocal()
    try:
        yield db
    finally:
        db.close()
class userVerification(BaseModel):
             password:str
             new_password:str
 
db_dependency=Annotated[Session,Depends(get_db)]
user_dependency=Annotated[dict,Depends(get_current_user)]
bcrypt_context=CryptContext(schemes=['bcrypt'],deprecated='auto')


@router.get("/",status_code=status.HTTP_200_OK)
async def current_user(db: db_dependency, user: user_dependency):
    if user is None:
        raise HTTPException( status_code=401,detail='Invalid user')
    return db.query(User).filter(User.id==user.get('user_id')).first()

@router.put("/password/",status_code=status.HTTP_200_OK)
async def change_password(db:db_dependency,user:user_dependency,verification:userVerification):
    if user is None:
            raise HTTPException( status_code=401,detail='Invalid user')
    user_model=db.query(User).filter(User.id==user.get('user_id')).first()
    if user_model is None:
        raise HTTPException(
        status_code=404,
        detail="User not found"
    )
    if not bcrypt_context.verify(verification.password,user_model.hashed_password):
         raise HTTPException(status_code=401, detail='Invalid password')
    user_model.hashed_password=bcrypt_context.hash(verification.new_password)
    db.add(user_model)
    db.commit()

@router.put("/phoneno/{phone_number}",status_code=status.HTTP_204_NO_CONTENT)
async def change_phone(db:db_dependency,user:user_dependency,phone_number:str=Path(min_length=10,max_length=10)):
    if user is None:
        raise HTTPException( status_code=401,detail='Invalid user')
    user_model=db.query(User).filter(User.id==user.get('user_id')).first()
    if user_model is None:
        raise HTTPException(
        status_code=404,
        detail="User not found"
    )
    user_model.phone_number=phone_number
    db.add(user_model)
    db.commit()
      
     