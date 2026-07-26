from fastapi import APIRouter, Depends, status, HTTPException
from typing import Annotated
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from database import sessionlocal
from passlib.context import CryptContext
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
from model import User
from datetime import timedelta, datetime, timezone
from jose import JWTError, jwt

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

SECRET_KEY = "b9f5261526ad59836d001728c92f2fdb94956b268745e0745fa37b0357078dbb"
ALGORITHM = "HS256"


def get_db():
    db = sessionlocal()
    try:
        yield db
    finally:
        db.close()


db_dependency = Annotated[Session, Depends(get_db)]
bcrypt_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_bearer = OAuth2PasswordBearer(tokenUrl="/auth/token")


class RequestUser(BaseModel):
    email: str = Field(min_length=5)
    user_name: str
    full_name: str
    password: str = Field(min_length=8)
    role: str
    phone_number: str = Field(min_length=10, max_length=10)


class Token(BaseModel):
    access_token: str
    token_type: str


def authenticate_user(user_name: str, password: str, db):
    user = db.query(User).filter(User.user_name == user_name).first()

    if user is None:
        return False

    if not bcrypt_context.verify(password, user.hashed_password):
        return False

    return user


def create_access_token(user_name: str, user_id: int, role: str, expires_delta: timedelta):
    encode = {
        "sub": user_name,
        "user_id": user_id,
        "role": role
    }

    expire = datetime.now(timezone.utc) + expires_delta

    encode.update({"exp": expire})

    return jwt.encode(encode, SECRET_KEY, algorithm=ALGORITHM)


async def get_current_user(token: Annotated[str, Depends(oauth2_bearer)]):

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials"
    )

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        username = payload.get("sub")
        user_id = payload.get("user_id")
        role = payload.get("role")

        if username is None or user_id is None:
            raise credentials_exception

        return {
            "username": username,
            "user_id": user_id,
            "role": role
        }

    except JWTError:
        raise credentials_exception


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_user(db: db_dependency, user: RequestUser):

    existing_user = db.query(User).filter(
        (User.user_name == user.user_name) |
        (User.email == user.email)
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already exists"
        )

    user_model = User(
        email=user.email,
        user_name=user.user_name,
        full_name=user.full_name,
        hashed_password=bcrypt_context.hash(user.password),
        role=user.role,
        phone_number=user.phone_number
    )

    db.add(user_model)
    db.commit()
    db.refresh(user_model)

    return {
        "message": "User created successfully"
    }


@router.post("/token", response_model=Token)
async def login_for_access_token(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: db_dependency
):

    user = authenticate_user(
        form_data.username,
        form_data.password,
        db
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )

    token = create_access_token(
        user.user_name,
        user.id,
        user.role,
        timedelta(minutes=30)
    )

    return {
        "access_token": token,
        "token_type": "bearer"
    }