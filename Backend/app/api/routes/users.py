import os
import shutil
import time
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.config import settings
from app.api.dependencies.auth import get_current_user, RoleChecker
from app.schemas.user import UserOut, UserBrief
from app.repositories import user_repo, activity_repo
from app.models.user import User

router = APIRouter()

@router.get("/me", response_model=UserOut)
def read_user_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.get("/lawyers", response_model=List[UserBrief])
def get_lawyers(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["ADMIN", "LAWYER"]))
):
    lawyers = db.query(User).filter(User.role == "LAWYER", User.is_active == True).all()
    return lawyers

@router.get("/judges", response_model=List[UserBrief])
def get_judges(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["ADMIN"]))
):
    judges = db.query(User).filter(User.role == "JUDGE", User.is_active == True).all()
    return judges

@router.post("/profile-picture", response_model=UserOut)
def upload_profile_picture(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify file type
    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext not in [".jpg", ".jpeg", ".png", ".webp", ".gif"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image format. Allowed: JPG, JPEG, PNG, WEBP, GIF"
        )
        
    # Ensure directory exists
    os.makedirs(settings.PROFILE_UPLOAD_DIR, exist_ok=True)
    
    # Save file with unique name
    filename = f"user_{current_user.id}_{int(time.time())}{file_ext}"
    file_path = os.path.join(settings.PROFILE_UPLOAD_DIR, filename)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Could not save profile image: {str(e)}"
        )
        
    # Update profile url in DB
    relative_url = f"/static/profiles/{filename}"
    current_user.profile_picture_url = relative_url
    
    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    
    # Log action
    log = activity_repo.model(
        user_id=current_user.id,
        action="UPDATE_PROFILE_PICTURE",
        description=f"User {current_user.full_name} updated profile picture."
    )
    activity_repo.create(db, obj_in=log)
    
    return current_user
